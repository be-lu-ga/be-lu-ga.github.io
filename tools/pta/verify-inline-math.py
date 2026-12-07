#!/usr/bin/env python3
"""检查派生出的 PTA Markdown 是否还残留「行内 $$…$$」。

判定与生成器补丁一致：
- 整行恰好一对 `$$…$$` → 合法块级公式，允许存在；
- 一行里出现偶数个 `$$` 但不是整行一对 → 会被 markdown-it-mathjax3 漏成字面量，算残留；
- 一行里出现奇数个 `$$` → 定界符不配对，算错误。

用法：
    python tools/pta/verify-inline-math.py                # 默认扫 ../output/pta
    python tools/pta/verify-inline-math.py <dir> --quiet

退出码：0 = 干净；1 = 有残留或定界符不配对。
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

BLOCK_RE = re.compile(r"\s*\$\$.+\$\$\s*")


def scan(root: Path) -> tuple[int, int, list[str]]:
    files = sorted(root.rglob("*.md"))
    blocks = 0
    issues: list[str] = []
    for path in files:
        try:
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError as exc:  # pragma: no cover - 读不到就报出来
            issues.append(f"{path}: 无法读取（{exc}）")
            continue
        for lineno, line in enumerate(text.splitlines(), 1):
            n = line.count("$$")
            if n == 0:
                continue
            if n == 2 and BLOCK_RE.fullmatch(line):
                blocks += 1
                continue
            kind = "未配对" if n % 2 else "行内残留"
            issues.append(f"{path.relative_to(root)}:{lineno}: {kind}（{n} 个 $$）")
    return len(files), blocks, issues


def main() -> int:
    parser = argparse.ArgumentParser(description="检查 PTA 派生的 Markdown 是否残留行内 $$…$$")
    parser.add_argument("root", nargs="?", help="派生目录，默认 ../output/pta")
    parser.add_argument("--quiet", action="store_true", help="只在有问题时输出逐条明细")
    args = parser.parse_args()

    default_root = Path(__file__).resolve().parents[3] / "output" / "pta"
    root = Path(args.root) if args.root else default_root
    if not root.is_dir():
        print(f"[error] 目录不存在：{root}", file=sys.stderr)
        return 2

    files, blocks, issues = scan(root)
    if not args.quiet:
        print(f"扫描 {files} 个 Markdown，块级公式 {blocks} 处")
    if issues:
        for item in issues:
            print(f"  [x] {item}")
        print(f"\n发现 {len(issues)} 处问题：行内 $$…$$ 应为 0。", file=sys.stderr)
        return 1
    if not args.quiet:
        print("未发现行内 $$…$$ 残留。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
