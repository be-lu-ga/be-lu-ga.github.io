#!/usr/bin/env python3
"""给 PTA 派生的 `build_md.py` 打上「行内公式定界符归一化」补丁（幂等）。

背景
----
PTA 题面把行内数学写成 `$$x$$`（例如「给定 $$N$$ 个整数」）。`markdown-it-mathjax3`
只把**独立成行**的 `$$…$$` 当作块级公式渲染，句中的 `$$x$$` 会原样漏成字面量，
线上表现为 61 个页面、850 处 `$$`。站点正文的修复位置在这个生成器里，而不是
`docs/c/pta` 的生成结果（那里每次 sync 都会被覆盖，见 docs/REDESIGN_AUDIT.md §7.2）。

生成器位于仓库外（`output/playwright/pta/build_md.py`），由 `refresh_pta_status.ps1`
调用，因此这里提供一个可复现的补丁脚本，而不是把补丁留在本机手工改动里。

用法
----
    python tools/pta/fold-inline-math.py            # 打补丁（已打过会直接跳过）
    python tools/pta/fold-inline-math.py --dry-run  # 只看会改哪里
    python tools/pta/fold-inline-math.py <path>     # 指定生成器路径

打完后必须**整链**重跑 build_md.py → append_md.py → build_index.py，
再 `pwsh -NoProfile -File ./sync-content.ps1`；单独跑 build_md.py 会抹掉
append_md.py 追加的「知识点 / 解题思路 / 参考代码」段。详见 tools/pta/README.md。
"""

from __future__ import annotations

import argparse
import py_compile
import shutil
import sys
from datetime import datetime
from pathlib import Path

FUNC_NAME = "fold_inline_math"
FUNC_ANCHOR = "def normalize_content(md):"
CALL_ANCHOR = '    md = md.replace("\\r\\n", "\\n")\n'
CALL_LINE = "    md = fold_inline_math(md)\n"

FUNC_SOURCE = '''def fold_inline_math(md):
    """PTA 题面把行内公式统一写成 $$x$$，而 markdown-it-mathjax3 只把独立成行的 $$…$$ 当块级公式，
    句中（或与正文混排）的 $$x$$ 会原样显示成 $$ 字面量。这里把「非独立成行」的 $$…$$ 收成行内 $…$，
    独立成行的块级公式保持不动。只在该行 $$ 成对（出现偶数次）时处理，避免破坏不成对的内容。"""
    out = []
    for line in md.split("\\n"):
        n = line.count("$$")
        # 只有「整行恰好一对 $$…$$」才是块级公式；同一行里连写多个 $$x$$ 仍是行内公式
        is_block = (n == 2 and re.fullmatch(r"\\s*\\$\\$.+\\$\\$\\s*", line) is not None)
        if n and n % 2 == 0 and not is_block:
            line = re.sub(r"\\$\\$([^$\\n]+?)\\$\\$", r"$\\1$", line)
        out.append(line)
    return "\\n".join(out)


'''


def default_target() -> Path:
    # c-kb/tools/pta/fold-inline-math.py → <workspace>/output/playwright/pta/build_md.py
    return Path(__file__).resolve().parents[3] / "output" / "playwright" / "pta" / "build_md.py"


def patch(target: Path, dry_run: bool) -> int:
    if not target.is_file():
        print(f"[error] 找不到生成器：{target}", file=sys.stderr)
        print("        用 `--` 位置参数传入实际路径，或设置环境变量 PTA_GENERATOR。", file=sys.stderr)
        return 2

    text = target.read_text(encoding="utf-8")
    already_has_func = f"def {FUNC_NAME}(md):" in text
    already_has_call = CALL_LINE.strip() in text

    if already_has_func and already_has_call:
        print(f"[skip] 已经打过补丁：{target}")
        return 0
    if already_has_func and not already_has_call:
        print(f"[error] {target} 里已有 fold_inline_math 定义，但没有调用；请人工检查。", file=sys.stderr)
        return 2
    if FUNC_ANCHOR not in text:
        print(f"[error] 找不到锚点 `{FUNC_ANCHOR}`，生成器版本可能变了。", file=sys.stderr)
        return 2
    if CALL_ANCHOR not in text:
        print("[error] normalize_content() 里找不到 `md = md.replace(\"\\r\\n\", \"\\n\")`。", file=sys.stderr)
        return 2
    if text.count(CALL_ANCHOR) != 1:
        print("[error] 调用锚点不唯一，拒绝自动修改。", file=sys.stderr)
        return 2

    patched = text.replace(FUNC_ANCHOR, FUNC_SOURCE + FUNC_ANCHOR, 1)
    patched = patched.replace(CALL_ANCHOR, CALL_ANCHOR + CALL_LINE, 1)

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = target.with_suffix(target.suffix + f".bak-{stamp}")

    if dry_run:
        print(f"[dry-run] 会备份到 {backup.name}")
        print(f"[dry-run] 会在 `{FUNC_ANCHOR}` 之前插入函数，并在 normalize_content 内插入调用")
        print(f"[dry-run] 目标文件：{target}")
        return 0

    shutil.copy2(target, backup)
    target.write_text(patched, encoding="utf-8", newline="\n")
    try:
        py_compile.compile(str(target), doraise=True)
    except py_compile.PyCompileError as exc:
        shutil.copy2(backup, target)
        print(f"[error] 打完补丁后语法检查失败，已回滚：{exc}", file=sys.stderr)
        return 2

    print(f"[ok] 已打补丁：{target}")
    print(f"     备份：{backup.name}")
    print("     下一步：整链重跑 build_md.py → append_md.py → build_index.py，再跑 sync-content.ps1")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="给 PTA 的 build_md.py 打行内公式补丁（幂等）")
    parser.add_argument("path", nargs="?", help="build_md.py 路径；省略时用默认位置")
    parser.add_argument("--dry-run", action="store_true", help="只报告会改什么，不写文件")
    args = parser.parse_args()

    target = Path(args.path) if args.path else default_target()
    return patch(target, args.dry_run)


if __name__ == "__main__":
    raise SystemExit(main())
