#Requires -Version 7
<#
.SYNOPSIS
  批量把《C语言复习笔记.html》的每一章（按 <h1 id="…"> 切分）转成 c-kb/docs/c/notes/<slug>.md，并逐章校验。
.DESCRIPTION
  自动发现正文里所有 <h1 id="…">（页首标题 "c-语言复习笔记" 只是目录卡，跳过），按 $ChapterFiles 表给输出文件命名；
  遇到表里没有的新章节直接报错并列出 id，提示补表。每章范围 = 本章 <h1> → 下一章 <h1>，最后一章到 </main>。
  转完用 render-check.mjs（VitePress 自己的渲染器）统计渲染后的构件数，与源 HTML 切片里的构件数逐项对照，
  再扫描残留标记（{.  tc-  hanchor  {=  ☐  字面 **  标题 id 残留）。任何一项不一致都以非 0 退出码结束。
.EXAMPLE
  pwsh -NoProfile -File c-kb\tools\convert\convert-all.ps1
  pwsh -NoProfile -File c-kb\tools\convert\convert-all.ps1 -Only ch03,ch04      # 只转指定章节
  pwsh -NoProfile -File c-kb\tools\convert\convert-all.ps1 -SkipCheck          # 只转不校验
  pwsh -NoProfile -File c-kb\tools\convert\convert-all.ps1 -CheckOnly         # 不转，只校验已有文件
  pwsh -NoProfile -File c-kb\tools\convert\convert-all.ps1 -Force             # 覆盖被手工改过的章节
.NOTES
  转换会用源 HTML 重新生成 docs/c/notes/<slug>.md，手工校对过的修改会被覆盖。
  每次转换后把输出文件的 SHA-256 记到 tools/convert/.notes-manifest.json；下次运行时发现某文件与记录不一致（= 被手工改过）就跳过并提示，
  只有加 -Force 才覆盖。npm run build / dev 不会触发本脚本，笔记转换是独立的 npm run notes。
#>
param(
  [string]$Source = 'D:\日常学习\计算导论与程序设计\C语言复习笔记.html',
  [string]$OutDir,                                   # 默认 c-kb/docs/c/notes
  [string]$Pandoc,                                   # 默认 便携版 c-kb/tools/pandoc/pandoc-3.14/pandoc.exe
  [string[]]$Only,                                   # 只处理这些 slug
  [switch]$SkipCheck,
  [switch]$CheckOnly,                                # 不转换，只对已有文件做校验
  [switch]$Force                                     # 覆盖被手工修改过的章节
)

$ErrorActionPreference = 'Stop'
$kbRoot   = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
if (-not $OutDir) { $OutDir = Join-Path $kbRoot 'docs\c\notes' }
if (-not $Pandoc) { $Pandoc = (Resolve-Path (Join-Path $PSScriptRoot '..\pandoc\pandoc-3.14\pandoc.exe')).Path }
$chapterScript = Join-Path $PSScriptRoot 'convert-chapter.ps1'
$checkScript   = Join-Path $PSScriptRoot 'render-check.mjs'

# h1 id → 输出文件名（docs/c/notes/<slug>.md → 站内 /c/notes/<slug>）
$ChapterFiles = [ordered]@{
  '第一章-计算机基础'             = 'ch01'
  '第二章-c-语言概述'             = 'ch02'
  '第三章-基本数据类型与运算'     = 'ch03'
  '第四章-运行控制与数组'         = 'ch04'
  '第五章-函数'                   = 'ch05'
  '第六章-指针'                   = 'ch06'
  '第七章-结构体共用体枚举与文件' = 'ch07'
  '附录-a-七章易错点总表'         = 'appendix-a'
  '配套图解与本笔记同目录'        = 'extras'
}
# 源文件里有、但不需要转的章节（附录 B 自测清单：勾选式清单，Markdown 版用不上）
$SkipChapters = @('附录-b-自测清单')

# 1) 发现章节
$html = [IO.File]::ReadAllText($Source, [Text.Encoding]::UTF8)
$h1s = @([regex]::Matches($html, '<h1 id="([^"]+)">') | ForEach-Object { [pscustomobject]@{ Id = $_.Groups[1].Value; Tag = $_.Value; Index = $_.Index } })
$firstId = @($ChapterFiles.Keys)[0]
$first = ($h1s | Where-Object { $_.Id -eq $firstId } | Select-Object -First 1).Index
if ($null -eq $first) { throw "找不到第一章标记，源文件结构变了？ $Source" }
$h1All = @($h1s | Where-Object { $_.Index -ge $first })
$h1s   = @($h1All | Where-Object { $SkipChapters -notcontains $_.Id })
$endAll = $html.IndexOf('</main>', $h1All[-1].Index)
if ($endAll -lt 0) { throw '找不到 </main>' }
$unknown = @($h1All | Where-Object { -not $ChapterFiles.Contains($_.Id) -and $SkipChapters -notcontains $_.Id })
if ($unknown.Count) { throw ("发现 $ChapterFiles 表里没有的章节，请先补表：`n" + (($unknown | ForEach-Object { "  id=$($_.Id)  offset=$($_.Index)" }) -join "`n")) }

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

# 手工修改保护：.notes-manifest.json 记录上次转换输出的哈希
$manifestPath = Join-Path $PSScriptRoot '.notes-manifest.json'
$manifest = if (Test-Path $manifestPath) { Get-Content $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json -AsHashtable } else { @{} }
if ($manifest -isnot [System.Collections.IDictionary]) { $manifest = @{} }
$manifestDirty = $false
$kept = @()

# 2) 逐章转换
# 每章范围 = 本章 <h1> → 源文件里紧挨着的下一个 <h1>（含被跳过的章节，否则跳过的内容会并进上一章），最后一章到 </main>
$rows = @()
for ($i = 0; $i -lt $h1s.Count; $i++) {
  $id  = $h1s[$i].Id
  $slug = $ChapterFiles[$id]
  if ($Only -and $Only -notcontains $slug) { continue }
  $startMarker = $h1s[$i].Tag
  $next = $h1All | Where-Object { $_.Index -gt $h1s[$i].Index } | Select-Object -First 1
  $endMarker   = if ($next) { $next.Tag } else { '</main>' }
  $out = Join-Path $OutDir "$slug.md"
  if (-not $CheckOnly) {
    $handEdited = (Test-Path $out) -and $manifest.ContainsKey($slug) -and ($manifest[$slug] -ne (Get-FileHash $out -Algorithm SHA256).Hash)
    if ($handEdited -and -not $Force) {
      "[$slug] 自上次转换后被手工修改，保留现有文件（要重新转换请加 -Force）"
      $kept += $slug
    } else {
      $line = & $chapterScript -Source $Source -StartMarker $startMarker -EndMarker $endMarker -Out $out -Pandoc $Pandoc
      "[$slug] $line"
      $manifest[$slug] = (Get-FileHash $out -Algorithm SHA256).Hash
      $manifestDirty = $true
    }
  }

  # 源切片构件数（用于对照）
  $a = $html.IndexOf($startMarker); $b = $html.IndexOf($endMarker, $a)
  $seg = $html.Substring($a, $b - $a)
  $src = @{
    h2 = ([regex]::Matches($seg, '<h2 ')).Count;  h3 = ([regex]::Matches($seg, '<h3 ')).Count;  h4 = ([regex]::Matches($seg, '<h4 ')).Count
    tables = ([regex]::Matches($seg, '<table')).Count;  cases = ([regex]::Matches($seg, 'class="tc-case')).Count
    callouts = ([regex]::Matches($seg, 'class="callout"')).Count;  pre = ([regex]::Matches($seg, '<pre>')).Count
    tasks = ([regex]::Matches($seg, 'class="task"')).Count;  math = ([regex]::Matches($seg, '<math ')).Count
    sub = ([regex]::Matches($seg, '<sub>')).Count;  sup = ([regex]::Matches($seg, '<sup>')).Count
    strong = ([regex]::Matches($seg, '<strong>')).Count;  chars = $b - $a
    literalStars = ([regex]::Matches(([regex]::Replace(([regex]::Replace($seg, '<pre>[\s\S]*?</pre>', '')), '<code[\s\S]*?</code>', '')), '(?<!\*)\*\*(?!\*)')).Count
  }
  $rows += [pscustomobject]@{ slug = $slug; id = $id; out = $out; src = $src }
}

# 3) 校验
$bad = @()
if (-not $SkipCheck) {
  $files = @($rows | ForEach-Object { $_.out })
  Push-Location $kbRoot
  try { $json = & node $checkScript @files 2>&1 } finally { Pop-Location }
  $rendered = @{}
  foreach ($l in $json) { if ("$l".StartsWith('{')) { $o = ("$l" | ConvertFrom-Json); $rendered[[IO.Path]::GetFileName($o.file)] = $o } else { "node: $l" } }

  foreach ($r in $rows) {
    $o = $rendered[[IO.Path]::GetFileName($r.out)]
    $s = $r.src
    $text = [IO.File]::ReadAllText($r.out, [Text.Encoding]::UTF8)
    $residue = 0
    # 残留扫描只看正文：先按行去掉围栏代码块（``` 开头的行切换状态），再去掉行内代码
    $prose = [Text.StringBuilder]::new()
    $inFence = $false; $fenceLines = 0
    foreach ($line in ($text -split "`r?`n")) {
      if ($line -match '^```') { $inFence = -not $inFence; $fenceLines++; continue }
      if (-not $inFence) { [void]$prose.AppendLine($line) }
    }
    if ($inFence) { "  UNBALANCED FENCE in $($r.slug) ($fenceLines fence lines)" }
    $prose = [regex]::Replace($prose.ToString(), '`[^`\r\n]*`', '')
    foreach ($p in '\{\.', 'tc-', 'hanchor', '\{=', '☐', '\]\(<?(?!/|https?:|#)', '<blockquote', '</?(div|span) ') { $n = ([regex]::Matches($prose, $p)).Count; if ($n) { $residue += $n; "  residue $($r.slug): $n x $p" } }
    $cmp = [ordered]@{
      'h2'      = @($s.h2,  $o.h2)
      'h3'      = @($s.h3,  $o.h3)
      'h4'      = @($s.h4,  $o.h4)
      'tables'  = @(($s.tables + $s.cases), $o.tables)
      'callout' = @($s.callouts, $o.customBlocks)
      'code'    = @($s.pre, $o.pre)
      'task'    = @($s.tasks, $o.taskItems)
      'math'    = @($s.math, $o.math)
      'sub'     = @($s.sub, $o.sub)
      'sup'     = @($s.sup, $o.sup)
    }
    $mismatch = @($cmp.GetEnumerator() | Where-Object { $_.Value[0] -ne $_.Value[1] } | ForEach-Object { "$($_.Key) $($_.Value[0])→$($_.Value[1])" })
    if ($o.vueErrors) { $mismatch += "vue $($o.vueErrors) error(s)"; "  vue: $($r.slug): $($o.vueError)" }
    if ($o.exposedMustache) { $mismatch += "exposed {{ $($o.exposedMustache)" }
    $strongNote = "strong $($s.strong)→$($o.strongs)  literal** $($s.literalStars)→$($o.literalDoubleStars)"
    $r | Add-Member -NotePropertyName mdChars -NotePropertyValue $text.Length -Force
    $r | Add-Member -NotePropertyName mismatch -NotePropertyValue ($mismatch -join ', ') -Force
    $r | Add-Member -NotePropertyName residue -NotePropertyValue $residue -Force
    $r | Add-Member -NotePropertyName strongNote -NotePropertyValue $strongNote -Force
    $r | Add-Member -NotePropertyName idResidue -NotePropertyValue ($o.braceResidue + $o.headingIdsWithBrace) -Force
    if ($mismatch.Count -or $residue -or ($o.literalDoubleStars -ne $s.literalStars) -or $o.braceResidue -or $o.headingIdsWithBrace) { $bad += $r.slug }
  }
}

# 4) 汇总
$rows | Select-Object @{n='slug';e={$_.slug}}, @{n='srcChars';e={$_.src.chars}}, mdChars, @{n='tables(src→md)';e={"$($_.src.tables)+$($_.src.cases)"}}, strongNote, idResidue, residue, mismatch | Format-Table -AutoSize | Out-String -Width 220
if ($manifestDirty) { $manifest | ConvertTo-Json -Depth 2 | Set-Content $manifestPath -Encoding utf8; "manifest: $($manifest.Count) 个文件的哈希 → $manifestPath" }
if ($kept.Count) { "kept: 跳过被手工修改的章节 $($kept -join ', ')" }
"done: $($rows.Count) file(s) → $OutDir"
if ($bad.Count) { "FAILED: $($bad -join ', ')"; exit 1 }
