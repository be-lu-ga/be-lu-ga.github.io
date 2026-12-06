#Requires -Version 7
<#
.SYNOPSIS
  从《C语言复习笔记.html》切出一章，用 pandoc + html2md.lua 转成 Markdown（VitePress 方言）。
.EXAMPLE
  pwsh -NoProfile -File convert-chapter.ps1 -StartMarker '<h1 id="第一章-计算机基础">' -EndMarker '<h1 id="第二章-c-语言概述">' -Out ..\..\docs\c\notes\ch01.md
#>
param(
  [string]$Source     = 'D:\日常学习\计算导论与程序设计\C语言复习笔记.html',
  [Parameter(Mandatory)][string]$StartMarker,
  [Parameter(Mandatory)][string]$EndMarker,
  [Parameter(Mandatory)][string]$Out,
  [string]$Pandoc = (Join-Path $PSScriptRoot '..\pandoc\pandoc-3.14\pandoc.exe'),
  [switch]$KeepIntermediate
)

$ErrorActionPreference = 'Stop'
$html = Get-Content -Raw -Encoding UTF8 $Source
$a = $html.IndexOf($StartMarker); $b = $html.IndexOf($EndMarker)
if ($a -lt 0 -or $b -lt 0 -or $b -le $a) { throw "marker not found: a=$a b=$b" }
$ch = $html.Substring($a, $b - $a)

# 1) <blockquote class="callout"> → <div class="callout">（按嵌套栈配对，pandoc 会丢 blockquote 的 class）
$rx = [regex]'<blockquote\b[^>]*>|</blockquote>'
$stack = [System.Collections.Generic.Stack[bool]]::new()
$sb = [System.Text.StringBuilder]::new(); $pos = 0
foreach ($m in $rx.Matches($ch)) {
  [void]$sb.Append($ch.Substring($pos, $m.Index - $pos))
  if ($m.Value.StartsWith('<blockquote')) {
    $isCallout = $m.Value -match 'class="callout"'; $stack.Push($isCallout)
    [void]$sb.Append($(if ($isCallout) { '<div class="callout">' } else { $m.Value }))
  } else {
    [void]$sb.Append($(if ($stack.Pop()) { '</div>' } else { '</blockquote>' }))
  }
  $pos = $m.Index + $m.Length
}
[void]$sb.Append($ch.Substring($pos))

$dir = Split-Path -Parent $Out
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$pre = Join-Path $dir ('.' + [IO.Path]::GetFileNameWithoutExtension($Out) + '.slice.html')
[IO.File]::WriteAllText($pre, $sb.ToString(), [Text.UTF8Encoding]::new($false))

# 2) pandoc
#    writer 扩展开关（-t 的 +/-）：开 header_attributes（标题带 {#id}，VitePress 沿用原锚点 id）；关 subscript/superscript（<sub>/<sup> 原样保留）；
#    关 simple/multiline/grid tables（全部写管道表）；关 smart（"——" 不被写成 ------）；
#    关 raw_attribute（行内 <strong> 原样写出，否则会变成 `<strong>`{=html}，markdown-it 不认识）。
#    无语言代码块 pandoc 会写成缩进代码（indented_code_blocks 不是 writer 扩展，关不掉）→ 在 html2md.lua 里改成裸围栏。
$md = & $Pandoc $pre -f html -t markdown-subscript-superscript-simple_tables-multiline_tables-grid_tables-smart-raw_attribute `
          --markdown-headings=atx --wrap=none --lua-filter (Join-Path $PSScriptRoot 'html2md.lua')
if ($LASTEXITCODE -ne 0) { throw "pandoc failed: $LASTEXITCODE" }
$text = ($md -join "`n")

# 3) ::: {.warning} → ::: warning（VitePress 容器语法）
$text = [regex]::Replace($text, '(?m)^(\s*):::\s*\{\.([A-Za-z][\w-]*)\}\s*$', '$1::: $2')

# 4) 同目录静态页的相对链接（如 "配套图解"表里的 C-format-spec.html）→ 课程目录下的绝对路径 /c/<文件名>.html；
#    笔记页在 /c/notes/ 下，相对路径会指到 /c/notes/C-format-spec.html（静态页放在 docs/public/c/，
#    站内路径是 /c/<文件名>；config.mts 和 theme/index.ts 按 /xxx.html 匹配并加 target=_self）
$text = [regex]::Replace($text, '\]\((?!/|https?:|#)(<?)([A-Za-z][\w-]*\.html)', { param($m) '](' + $m.Groups[1].Value + '/c/' + $m.Groups[2].Value })

[IO.File]::WriteAllText($Out, $text + "`n", [Text.UTF8Encoding]::new($false))
if (-not $KeepIntermediate) { Remove-Item $pre -Force }
"slice: $($b - $a) chars → $Out ($($text.Length) chars)"
