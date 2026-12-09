# PTA 派生链 · 行内公式修复的可复现性说明

> 对应审计报告 `docs/REDESIGN_AUDIT.md` §7.2（T0.5）与 §8.5。
> 本文回答三件事：**为什么**要改、**改在哪**、**怎么从零复现一次**。

## 1. 症状

PTA 题面里的行内公式在页面上原样漏成 `$$` 字面量：

```
给定$$N$$个整数 a₁, a₂, …, a_N，要求……
```

- 全站 61 个页面、850 处；
- 集中在 `docs/c/pta/数据结构实验指导C语言版/编程题/` 与 `计算导论与程序设计2026习题集/编程题/`；
- 同一页的独立块级公式（如 `$$\pi$$` 单独成行）渲染正常，所以肉眼像是「有的公式好、有的坏」。

## 2. 根因

| 环节 | 实际情况 |
| --- | --- |
| 题面来源 | PTA（pintia.cn）接口返回的 Markdown 用 `$$x$$` 表示**行内**公式，`$$ … $$` 单独成行表示块级公式 |
| 渲染器 | `markdown-it-mathjax3@4.3.2`（`config.mts` 的 `markdown.math: true`）只把**整行** `$$…$$` 当块级公式解析；夹在句子中的 `$$x$$` 不匹配行级规则，原样输出 |
| 转义层 | `sync-content.ps1` 的 `Protect-Markdown()` 对代码外裸 `<` 转义，但不处理 `$$`，因此问题一路带到成品页 |
| 源数据 | `output/pta/raw/` 的题面 JSON 里共 1618 处 `$$`，**0 对跨行** —— 也就是说它们全是行内写法被错误地当成了块级定界符 |

结论：这是**生成器输出格式的错误**，不是 VitePress 的渲染缺陷，也不是某几个页面的手写笔误。

## 3. 为什么不直接改 `docs/c/pta/`

`docs/c/pta/` 是派生目录：每次 `sync-content.ps1` 都会 `Remove-Item -Recurse -Force docs/c/pta` 再从 `output/pta` 整目录复制。手改 346 个文件会在下一次同步时全部丢失；而且 `docs/c/pta/README` 与题集总览页都明确写着「要改题解请改源目录」。

因此修复点放在生成链上游：**`output/playwright/pta/build_md.py`**。

## 4. 修复位置与工具

生成器不在本仓库里（它在工作区的 `output/playwright/pta/`，由 D 盘的 `refresh_pta_status.ps1` 调用），为了保证「换一台机器也能复现」，补丁本身以脚本形式随仓库分发：

| 文件 | 作用 |
| --- | --- |
| `tools/pta/fold-inline-math.py` | 给 `build_md.py` 打补丁（幂等、自动备份、`py_compile` 校验，失败自动回滚） |
| `tools/pta/verify-inline-math.py` | 扫描 `output/pta/**/*.md`，确认不再有行内 `$$…$$` 残留、且块级公式未被误伤 |

补丁内容（与生成器里现有代码一致）：

```python
def fold_inline_math(md):
    """把「非独立成行」的 $$…$$ 收成行内 $…$，独立成行的块级公式保持不动。"""
    out = []
    for line in md.split("\n"):
        n = line.count("$$")
        is_block = (n == 2 and re.fullmatch(r"\s*\$\$.+\$\$\s*", line) is not None)
        if n and n % 2 == 0 and not is_block:
            line = re.sub(r"\$\$([^$\n]+?)\$\$", r"$\1$", line)
        out.append(line)
    return "\n".join(out)
```

并在 `normalize_content()` 的 `md = md.replace("\r\n", "\n")` 之后插入 `md = fold_inline_math(md)`。

**为什么用「整行恰好一对」判块级**：初版只判断「本行 `$$` 出现两次」就跳过，结果 `实验7-1 汉密尔顿回路.md:20`、`实验9-1 部落.md:20` 这类「一行里连写多个 `$$x$$`」被误判成块级公式、维持原样。改成 `re.fullmatch(r"\s*\$\$.+\$\$\s*", line)` 之后只有真正的独立成行块级公式被跳过。

## 5. 从零复现一次

环境（本机实测）：

```powershell
$Py = 'C:\Users\Rysta\AppData\Roaming\uv\python\cpython-3.12.14-windows-x86_64-none\python.exe'
# 本机没有可用的 `python` 命令，必须用上面的绝对路径
$env:PYTHONIOENCODING = 'utf-8'   # 控制台是 GBK，build_md.py 里的 ✅ 会抛 UnicodeEncodeError
```

> 这条链**不需要 bsk / Edge 登录**：`build_md.py` 读已抓好的 `output/pta/raw/*.json`，`append_md.py` 读 `output/pta/solutions/*.json`，`build_index.py` 读同一批 JSON。只有要刷新「做题状态」时才需要双击 `刷新PTA状态.bat`（那条路会额外依赖 bsk + Edge 扩展）。

### 步骤 0 · 备份

```powershell
$ws = 'C:\Users\Rysta\Documents\deepseek-harness\default-workspace'
Copy-Item "$ws\output\pta" "$ws\output\pta-backup-$(Get-Date -Format yyyyMMdd-HHmmss)" -Recurse
```

### 步骤 1 · 打补丁

```powershell
cd 'C:\Users\Rysta\Documents\deepseek-harness\default-workspace\c-kb'
& $Py tools\pta\fold-inline-math.py --dry-run     # 先看会改什么
& $Py tools\pta\fold-inline-math.py               # 实际打补丁（已打过会打印 [skip]）
```

目标文件默认推导为 `<workspace>\output\playwright\pta\build_md.py`；生成器换了位置就传参数：
`& $Py tools\pta\fold-inline-math.py 'D:\path\to\build_md.py'`。

### 步骤 2 · 整链重跑（**必须三步全跑**）

```powershell
$Py = 'C:\Users\Rysta\AppData\Roaming\uv\python\cpython-3.12.14-windows-x86_64-none\python.exe'
$env:PYTHONIOENCODING = 'utf-8'
$ws = 'C:\Users\Rysta\Documents\deepseek-harness\default-workspace'

Push-Location "$ws\output\playwright\pta"; & $Py build_md.py;    Pop-Location
Push-Location "$ws\output\pta\tools";      & $Py append_md.py;   Pop-Location
Push-Location "$ws\output\pta\tools";      & $Py build_index.py; Pop-Location
```

> ⚠️ **不能只跑 `build_md.py`**。它会把每个题面 md 整体重写，`append_md.py` 追加的
> `<!-- KP-APPEND START --> … <!-- KP-APPEND END -->`（知识点 / 解题思路 / 参考代码）会被整段抹掉：
> 2026-12-07 实测 343 个文件行数骤减（如 135 → 83、104 → 65），且 `output/pta` 不在 git 里、没有可回退的版本。
> 出问题的恢复方式：立刻重跑 `append_md.py`（幂等，会按 `solutions/*.json` 重新追加）再跑 `build_index.py`。

### 步骤 3 · 同步进站点

```powershell
cd 'C:\Users\Rysta\Documents\deepseek-harness\default-workspace\c-kb'
pwsh -NoProfile -File .\sync-content.ps1
```

预期输出（首次修复时实测）：

```
HTML 文件 → docs/public/c（4 个，见下方「已知取舍」）
MD 文件 → docs/c/pta：16 / 104 / 226 篇（合计 346）
LINK 复习笔记链接 368 处（250 个锚点可用）
IMG 图片扩展名规范化 4 处 → 18 张图
VUE vue-check: 346/346 page(s) compile
```

`sync-content.ps1` 末尾带 Vue 编译门禁，失败会直接 `throw`，构建前就能发现坏页面。

### 步骤 4 · 验证

```powershell
& $Py tools\pta\verify-inline-math.py           # 期望：块级公式 N 处、行内残留 0
git diff --stat -- docs/c/pta                   # 首次修复：61 files, 128 insertions(+), 128 deletions(-)
```

逐行核对（首次修复时用过的判据，可继续沿用）：

```powershell
git diff -U0 -- docs/c/pta | Select-String '^\+' | ForEach-Object {
  $new = $_.Line.Substring(1)
  # 期望每一行都满足 old.replace('$$','$') == new
}
```

更省事的替代：先 `git add docs/c/pta` 前把 diff 里的 `-` 行与 `+` 行各取一份，确认 `-` 行里只有 `$$→$` 的变化，且行数一一对应（128 行对 128 行）。

### 步骤 5 · 提交

```powershell
git add docs/c/pta
git commit -m "fix: 修复 PTA 题解行内公式定界符"
```

> 提交信息里避免反引号与 `$` 混排（PowerShell 会做变量插值）；写「双美元/单美元」即可。

## 6. 已知取舍

1. **生成器在仓库外**：补丁以脚本形式随仓库分发，换机器时执行步骤 1 即可；如果生成器以后被搬进仓库，把 `fold-inline_math` 直接合进 `build_md.py` 并删除本目录的补丁脚本。
2. **块级公式的合法写法**：`verify-inline-math.py` 允许「整行一对 `$$…$$`」存在（当前 `output/pta` 里只有 1 处：`计算导论与程序设计2026习题集\编程题\7-35 实验4_5_求幂值.md`）。如果以后题面出现「一行两对块级公式」，会被判为行内并收成单美元 —— 需要看实际渲染再决定是否放宽。
3. **`raw/*.json` 不可用时的降级**：如果重建时 `raw` 目录为空（从未抓过题面），`build_md.py` 会输出空题面；此时不要提交，先跑一次 `refresh_pta_status.ps1`/双击 `刷新PTA状态.bat` 重新抓取。
4. **不重抓也能修**：本次修复只用到已有的 `raw` 与 `solutions`，没有重新登录 PTA，也没有改动做题状态字段。
