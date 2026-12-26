#Requires -Version 7
<#
.SYNOPSIS
  把课程资料同步进 VitePress 站点（可重复执行，以源目录为准覆盖）。

.DESCRIPTION
  1) D:\日常学习\计算导论与程序设计\*.html  → docs/public/c/         （只拷仍要发布的；复习笔记/知识点总目录/专题页/旧演示页见 $skipHtml）
  2) content\pta\<题集>\**\*.md              → docs/c/pta/<题集>/...    （index.md 为题集总览页；重写 file:/// 与 ~/ 图片链接；转义裸露的 `<`）
     其中指向《C语言复习笔记.html#锚点》的「复习笔记」链接改指 Markdown 版 /c/notes/<章>#锚点（锚点 id 在转换时原样保留）。
  3) content\pta\raw\images\*                → docs/public/c/c/pta-images/ （题面图片）
  4) 用 VitePress 的渲染器 + Vue 编译器把 docs/c/pta 全部编译一遍，有页面失败就中止（否则 vitepress build 会报难懂的错误）。
  docs/c/pta 与 docs/public/c/pta-images 完全是派生内容，每次同步前先清空；docs/public 里的其它文件只覆盖不删除。

  为什么源头在 content/pta 而不是工作区的 output/pta：
  output/pta 是抓取流水线的工作目录（含 anno/solutions/tools 等中间产物，且不在任何 git 仓库里），
  直接同步等于把站点内容建在一个没有历史的地方。content/pta 入库，改题先改这里，才有 diff 与回滚。
  流水线产出新题后，把对应题集目录从 output/pta 提升到 content/pta，再跑 npm run sync。
#>
[CmdletBinding()]
param(
  [string]$NotesDir = 'D:\日常学习\计算导论与程序设计',
  [string]$PtaDir   = (Join-Path $PSScriptRoot 'content\pta'),
  [string]$Docs     = (Join-Path $PSScriptRoot 'docs'),
  [switch]$SkipVueCheck                                   # 跳过第 4 步（快，但构建时才可能发现坏页面）
)

$ErrorActionPreference = 'Stop'

<# VitePress 会把 Markdown 编译成 Vue 模板，正文里裸露的 `<`（如 `#include <stdio.h>`、`a<b`）会被当成 HTML 标签导致构建报错。
   只在普通文本中转义非 HTML 标签名的 `<xxx`；代码原样保留，公式由 MathJax 处理。 #>
$knownTags = [Collections.Generic.HashSet[string]]::new([string[]]@(
  'html','head','body','div','span','p','br','hr','img','a','details','summary','sub','sup','kbd','table','thead','tbody','tfoot',
  'tr','td','th','ul','ol','li','b','i','em','strong','code','pre','center','font','u','s','small','mark','h1','h2','h3','h4','h5','h6',
  'blockquote','dl','dt','dd','section','article','figure','figcaption','video','audio','source','svg','g','path','rect','circle','line',
  'style','script','del','ins','abbr','cite','q','var','samp','tt','ruby','rt','rp','wbr','noscript','iframe'
), [StringComparer]::OrdinalIgnoreCase)

function Protect-Math([string]$tex) {
  # 不做 HTML 全局解码。TeX 命令后的空格防止和变量名连成 \ltn。
  $tex.Replace('&lt;', '\lt ').Replace('&gt;', '\gt ')
}

function Protect-Markdown([string]$md) {
  # 从左向右一次匹配完整的代码跨度或公式，避免在其内部再次处理 < 和 {{。
  $inline = [regex]'(?<code>(?<ticks>`+)(?!`).*?(?<!`)\k<ticks>(?!`))|(?<math>(?<!\\)\$(?![\s$])(?:\\.|[^$\\])+(?<!\s)\$(?![0-9]))|<(?<slash>/?)(?<tag>[A-Za-z][A-Za-z0-9]*)|\{\{'
  $protectInline = [System.Text.RegularExpressions.MatchEvaluator]{
    param($m)
    if ($m.Groups['code'].Success) { return $m.Value }
    if ($m.Groups['math'].Success) { return Protect-Math $m.Value }
    if ($m.Value -eq '{{') { return '&#123;&#123;' }
    if ($knownTags.Contains($m.Groups['tag'].Value)) { return $m.Value }
    '&lt;' + $m.Value.Substring(1)
  }
  $sb = [Text.StringBuilder]::new($md.Length + 256)
  $fence = ''
  $inMath = $false
  foreach ($line in [regex]::Split($md, '\r?\n')) {
    if ($fence) {
      if ($line -match ('^\s*' + $fence + '+\s*$')) { $fence = '' }
      [void]$sb.Append($line).Append("`n"); continue
    }
    if ($inMath -or $line -match '^\s*\$\$') {
      $body = if ($inMath) { $line } else { $line -replace '^\s*\$\$', '' }
      $inMath = $body -notmatch '\$\$\s*$'
      [void]$sb.Append((Protect-Math $line)).Append("`n"); continue
    }
    if ($line -match '^\s*(`{3,}|~{3,})') {
      $fence = $Matches[1]
      [void]$sb.Append($line).Append("`n"); continue
    }
    # 源文件里残留的 <li>（PTA 题面常见，且通常不带 </li>）：交给 Vue 编译会报 "Element is missing end tag"。
    # 改写成 Markdown 列表项，容器标签 <ul>/<ol> 直接去掉，前后补空行让列表独立成块。
    if ($line -match '^\s*<li>\s?(.*)$') {
      $item = ($Matches[1] -replace '\s*</li>\s*$', '').TrimEnd()
      if ($sb.Length -and -not $sb.ToString().EndsWith("`n`n")) { [void]$sb.Append("`n") }
      $line = '- ' + $item
    }
    if ($line -match '^\s*</?[uo]l[^>]*>\s*$') {
      if ($sb.Length -and -not $sb.ToString().EndsWith("`n`n")) { [void]$sb.Append("`n") }
      [void]$sb.Append("`n"); continue
    }
    if ($line -match '^\s*</li>\s*$') { continue }
    [void]$sb.Append($inline.Replace($line, $protectInline)).Append("`n")
  }
  $sb.ToString()
}
$public = Join-Path $Docs 'public'
$ptaOut = Join-Path $Docs 'c\pta'
$imgOut = Join-Path $public 'c\pta-images'
# 派生目录先清空，源目录里删掉的文件不会在站点里残留
foreach ($d in $ptaOut, $imgOut) { if (Test-Path $d) { Remove-Item -Recurse -Force $d } }
New-Item -ItemType Directory -Force $public, $ptaOut, $imgOut | Out-Null

# 1) HTML 讲义 / 专题页
#    下列页面不再发布：3 个速查页已转成 Markdown（docs/c/topics/）；复习笔记、知识点总目录、两个旧交互演示页
#    属于「入口已下线」的遗留产物，原文件保留在 docs/.vitepress/archive/standalone-html/ 与笔记源目录，不再进站点。
$skipHtml = @(
  'C-format-spec.html', 'C-math-func.html', 'C-string-func.html',          # 已转 Markdown（docs/c/topics/）
  'C语言复习笔记.html', '知识点总目录.html',                                # 入口已下线的遗留总目录
  'c_bit_mask_led.html', 'c_structured_programming.html'                   # 入口已下线的旧交互演示
)
if (Test-Path $NotesDir) {
  Get-ChildItem $NotesDir -File -Filter *.html | Where-Object { $skipHtml -notcontains $_.Name } | ForEach-Object {
    Copy-Item $_.FullName (Join-Path $public "c\$($_.Name)") -Force
    'HTML  {0,-34} {1,8:N0} KB' -f $_.Name, ($_.Length / 1KB)
  }
} else {
  Write-Warning "笔记目录不存在：$NotesDir（跳过 HTML）"
}

# 2) 题解 Markdown（只取「目录内含同名 .md 索引页」的题集目录，自动跳过 anno/solutions/tools 等流水线目录）
if (-not (Test-Path $PtaDir)) { throw "PTA 目录不存在：$PtaDir" }
# 总入口是手写的 VitePress 页面，不经过题面转义。
$overview = Join-Path $PtaDir 'index.md'
if (Test-Path -LiteralPath $overview -PathType Leaf) {
  Copy-Item -LiteralPath $overview -Destination $ptaOut
}
$fileLink = 'file:///' + ($NotesDir -replace '\\', '/') + '/'

# 2a) 复习笔记锚点 → 所在章节（docs/c/notes/<slug>.md 里的 {#id}），用来把题解里的「复习笔记」链接改指 Markdown 版
$notesDir = Join-Path $Docs 'c\notes'
$anchorChapter = @{}
if (Test-Path $notesDir) {
  Get-ChildItem $notesDir -File -Filter *.md | ForEach-Object {
    $stem = $_.BaseName
    foreach ($m in [regex]::Matches([IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8), '\{#([^}]+)\}')) { $anchorChapter[$m.Groups[1].Value] = $stem }
  }
}
$unresolved = [Collections.Generic.HashSet[string]]::new()
$notesLink = [regex]::Escape($fileLink) + 'C语言复习笔记\.html(?:#([^)\s>"'']+))?'
$rewriteNotesLink = [System.Text.RegularExpressions.MatchEvaluator]{
  param($m)
  $anchor = $m.Groups[1]
  if ($anchor.Success -and $anchorChapter.ContainsKey($anchor.Value)) { '/c/notes/' + $anchorChapter[$anchor.Value] + '#' + $anchor.Value }
  elseif (-not $anchor.Success) { '/c/notes/ch01' }                                    # 不带锚点 → 从第一章开始
  else { [void]$unresolved.Add($anchor.Value); '/c/C语言复习笔记.html#' + $anchor.Value }  # Markdown 版里没有的锚点：退回 HTML 原版
}
$n = 0; $nNotesLink = 0
Get-ChildItem $PtaDir -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'index.md') } | ForEach-Object {
  $set = $_
  Get-ChildItem $set.FullName -Recurse -File -Filter *.md | ForEach-Object {
    $rel = [IO.Path]::GetRelativePath($PtaDir, $_.FullName)
    $dst = Join-Path $ptaOut $rel
    New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
    $t = Protect-Markdown (Get-Content $_.FullName -Raw -Encoding UTF8)
    $t2 = [regex]::Replace($t, $notesLink, $rewriteNotesLink)
    $nNotesLink += ([regex]::Matches($t, $notesLink)).Count
    $t = $t2.Replace($fileLink, '/c/').Replace('](~/', '](/c/pta-images/')
    [IO.File]::WriteAllText($dst, $t, [Text.UTF8Encoding]::new($false))
    $n++
  }
  "MD    {0,-34} 共 {1} 篇  →  docs/c/pta/{0}" -f $set.Name, (Get-ChildItem $set.FullName -Recurse -File -Filter *.md).Count
}
"MD    共同步 $n 篇题解"
if ($nNotesLink) {
  "LINK  复习笔记链接 $nNotesLink 处（$($anchorChapter.Count) 个锚点可用）→ /c/notes/<章>#锚点"
  if ($unresolved.Count) { Write-Warning "有 $($unresolved.Count) 个锚点在 docs/c/notes 里找不到，已退回 HTML 原版：$($unresolved -join '、')" }
}

# 3) 题面图片
#    有几张下载下来的文件没有扩展名（如 29、51、54）或扩展名是大写（.JPG）。Vite 只认小写扩展名，
#    否则会把 ![](/c/pta-images/29) 当成模块导入而解析失败。所以按文件头补上小写扩展名（29 → 29.jpg），并同步改写 Markdown 里的引用。
$imgSrc = Join-Path $PtaDir 'raw\images'
$imgRename = @{}                                   # 原文件名 → 站点内文件名
if (Test-Path $imgSrc) {
  Get-ChildItem $imgSrc -File | ForEach-Object {
    $newName = $_.Name
    if (-not $_.Extension) {
      $head = [IO.File]::ReadAllBytes($_.FullName)[0..11]
      $ext = if ($head[0] -eq 0xFF -and $head[1] -eq 0xD8) { '.jpg' }
             elseif ($head[0] -eq 0x89 -and $head[1] -eq 0x50) { '.png' }
             elseif ([Text.Encoding]::ASCII.GetString($head, 0, 3) -eq 'GIF') { '.gif' }
             elseif ([Text.Encoding]::ASCII.GetString($head, 8, 4) -eq 'WEBP') { '.webp' }
             else { '' }
      if ($ext) { $newName = $_.Name + $ext } else { Write-Warning "图片 $($_.Name) 没有扩展名且无法识别类型，原样复制" }
    } elseif ($_.Extension -cne $_.Extension.ToLowerInvariant()) {
      $newName = $_.BaseName + $_.Extension.ToLowerInvariant()
    }
    if ($newName -cne $_.Name) { $imgRename[$_.Name] = $newName }   # -cne：这里只是大小写不同，-ne 会判为相等
  }
}
$imgCount = @{ n = 0 }
$renameImg = [System.Text.RegularExpressions.MatchEvaluator]{
  param($m)
  $val = $m.Groups[2].Value
  if ($imgRename.ContainsKey($val)) { $imgCount.n++; $m.Groups[1].Value + $imgRename[$val] }
  elseif ($val -cmatch '\.[A-Z0-9]+$') {           # 引用写成 .JPG（磁盘上是 .jpg）：Vite 只认小写扩展名
    $imgCount.n++; $i = $val.LastIndexOf('.'); $m.Groups[1].Value + $val.Substring(0, $i) + $val.Substring($i).ToLowerInvariant()
  } else { $m.Value }
}
Get-ChildItem $ptaOut -Recurse -File -Filter *.md | ForEach-Object {
  $t = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8)
  $t2 = [regex]::Replace($t, '(\(/c/pta-images/)([^)\s>"'']+)', $renameImg)
  if ($t2 -cne $t) { [IO.File]::WriteAllText($_.FullName, $t2, [Text.UTF8Encoding]::new($false)) }
}
if ($imgRename.Count -or $imgCount.n) {
  $pairs = @($imgRename.Keys | Sort-Object | ForEach-Object { "$_ → $($imgRename[$_])" }) -join '，'
  "IMG   扩展名规范化：$pairs（改写 $($imgCount.n) 处引用）"
}
if (Test-Path $imgSrc) {
  Get-ChildItem $imgSrc -File | ForEach-Object {
    $name = if ($imgRename.ContainsKey($_.Name)) { $imgRename[$_.Name] } else { $_.Name }
    Copy-Item $_.FullName (Join-Path $imgOut $name) -Force
  }
  'IMG   {0} 张 → docs/public/c/pta-images' -f (Get-ChildItem $imgOut -File).Count
}

# 4) Vue 编译门禁：VitePress 把每页 Markdown 编译成 Vue 模板，裸露的未闭合标签等会让 vitepress build 直接失败
if (-not $SkipVueCheck) {
  $vueCheck = Join-Path $PSScriptRoot 'tools\convert\vue-check.mjs'
  if (-not (Test-Path $vueCheck)) { throw "找不到 $vueCheck" }
  Push-Location $PSScriptRoot
  try { $vueOut = & node $vueCheck $ptaOut; $vueCode = $LASTEXITCODE } finally { Pop-Location }
  $vueOut | ForEach-Object { "VUE   $_" }
  if ($vueCode -ne 0) { throw "docs/c/pta 里有页面无法编译成 Vue 模板（见上方 VUE FAIL 行）。请修好对应的源 Markdown（$PtaDir）后重新运行。" }
}
