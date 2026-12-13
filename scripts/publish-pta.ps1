#Requires -Version 7
<#
.SYNOPSIS
  一键刷新 PTA 做题状态并发布到站点（可选）。

.DESCRIPTION
  完整链路：
    1) 调用课程目录里的 refresh_pta_status.ps1 拉取 PTA 最新状态，更新 output\pta 的 Markdown；
    2) npm run sync      把 output\pta 的派生内容同步进 docs/c/pta（含图片）；
    3) npm run gen:backlinks
    4) npm run check:metadata / check:backlinks
    5) npm run build:docs + check:links（除非 -NoBuild）
    6) 只提交派生文件并 push 到 main；
    7) Cloudflare Pages 随后自动构建上线（约 1–2 分钟）。

  任何一步失败都会中止，不会提交或推送。
#>
[CmdletBinding()]
param(
  [string]$Repo          = (Split-Path -Parent $PSScriptRoot),
  [string]$RefreshScript = 'D:\日常学习\计算导论与程序设计\refresh_pta_status.ps1',
  [string]$Branch        = 'main',
  [switch]$SkipRefresh,
  [switch]$NoBuild,
  [switch]$SkipPush,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
Set-Location $Repo 2>$null

$DerivedPaths = @(
  'docs/c/pta',
  'docs/public/c/pta-images',
  'docs/.vitepress/data/backlinks.json'
)

function Step([string]$Text) { Write-Host ""; Write-Host "▸ $Text" -ForegroundColor Cyan }
function Ok([string]$Text)   { Write-Host "  ✓ $Text" -ForegroundColor DarkGray }
function Warn([string]$Text) { Write-Host "  ! $Text" -ForegroundColor Yellow }
function Die([string]$Text)  { Write-Host ""; Write-Host "✗ $Text" -ForegroundColor Red; exit 1 }

function Run-Npm([string]$Target) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { $out = (& npm run $Target 2>&1 | Out-String); $code = $LASTEXITCODE }
  finally { $ErrorActionPreference = $prev }
  $text = $out.TrimEnd()
  if ($text) { Write-Host $text -ForegroundColor DarkGray }
  if ($code -ne 0) { Die "npm run $Target 失败（退出码 $code）" }
}

# ── 0. 前置检查 ────────────────────────────────────────────────
Step '检查仓库与运行环境'
if (-not (Test-Path (Join-Path $Repo 'package.json'))) { Die "不像站点仓库：$Repo" }
$branch = (& git rev-parse --abbrev-ref HEAD 2>$null).Trim()
if ($LASTEXITCODE -ne 0) { Die "不是 git 仓库：$Repo" }
if ($branch -ne $Branch) { Die "当前分支是 $branch，不是 $Branch；请先切回 $Branch 再发布" }
if (Test-Path (Join-Path $Repo '.git/MERGE_HEAD')) { Die '仓库有未完成的 merge，先处理再发布' }
if (-not $SkipRefresh -and -not (Test-Path $RefreshScript)) { Die "找不到刷新脚本：$RefreshScript" }
Ok "repo = $Repo"
Ok "branch = $branch"

# ── 0.5 依赖自愈 ──────────────────────────────────────────────
# node_modules 丢失时（清盘/换机/被删）会以 ERR_MODULE_NOT_FOUND 的形式
# 砸在 sync 的 vue-check 上，这里先补齐依赖再继续。
if (-not (Test-Path (Join-Path $Repo 'node_modules/vitepress'))) {
  Step '缺少依赖，正在安装（npm install）'
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { & npm install --no-audit --no-fund 2>&1 | Out-String | Write-Host -ForegroundColor DarkGray; $code = $LASTEXITCODE }
  finally { $ErrorActionPreference = $prev }
  if ($code -ne 0) { Die "npm install 失败（退出码 $code）" }
  if (-not (Test-Path (Join-Path $Repo 'node_modules/vitepress'))) { Die 'npm install 后仍找不到 vitepress' }
  Ok '依赖已安装'
}

# ── 1. 刷新 PTA 状态 ───────────────────────────────────────────
if (-not $SkipRefresh) {
  Step '刷新 PTA 做题状态（Edge / bsk）'
  & pwsh -NoProfile -ExecutionPolicy Bypass -File $RefreshScript
  if ($LASTEXITCODE -ne 0) { Die "刷新脚本失败（退出码 $LASTEXITCODE）" }
  Ok '状态已刷新'
}

# ── 2. 同步派生内容 ────────────────────────────────────────────
Step '同步派生内容进 docs/c/pta'
Run-Npm 'sync'
Ok '同步完成'

# ── 3. 反向链接索引 ────────────────────────────────────────────
Step '重建反向链接索引'
Run-Npm 'gen:backlinks'
Ok 'backlinks.json 已更新'

# ── 4. 校验 ────────────────────────────────────────────────────
Step '校验 metadata 与反向链接'
Run-Npm 'check:metadata'
Run-Npm 'check:backlinks'
Ok '校验通过'

# ── 5. 构建与链接检查 ──────────────────────────────────────────
if (-not $NoBuild) {
  Step '构建站点并检查内链'
  Run-Npm 'build:docs'
  Run-Npm 'check:links'
  Ok '构建与内链检查通过'
}

# ── 6. 提交 ────────────────────────────────────────────────────
Step '检查是否有状态变化'
$paths = @($DerivedPaths | Where-Object { Test-Path -LiteralPath $_ })
if (-not $paths) { Die '找不到任何派生路径（docs/c/pta 等），检查仓库结构' }
$status = & git status --porcelain -- $paths
if (-not $status) {
  Ok '做题状态没有变化，无需提交'
  Write-Host ''
  Write-Host '✔ 已是最新，网站无需更新。' -ForegroundColor Green
  exit 0
}
Write-Host ($status -join "`n") -ForegroundColor DarkGray
if ($DryRun) { Ok 'DryRun：仅列出变化，不提交'; exit 0 }

$msg = "chore: 刷新 PTA 做题状态（{0}）" -f (Get-Date -Format 'yyyy-MM-dd HH:mm')
& git add -A -- $paths
& git commit -m $msg -- $paths | Out-Host
if ($LASTEXITCODE -ne 0) { Die '提交失败' }
Ok "已提交：$(git log -1 --oneline)"

# ── 7. 推送 ────────────────────────────────────────────────────
if (-not $SkipPush) {
  Step "推送 $Branch"
  $env:GIT_TERMINAL_PROMPT = '0'
  $pushed = $false
  for ($i = 1; $i -le 4; $i++) {
    $out = & git push origin $Branch 2>&1
    if ($LASTEXITCODE -eq 0) { $pushed = $true; break }
    Warn "第 $i 次推送失败：$($out | Select-Object -Last 1)"
    if ($i -lt 4) { Start-Sleep -Seconds 6 }
  }
  if (-not $pushed) { Die "推送失败（提交已在本地）。稍后手动执行：git push origin $Branch" }
  Ok '已推送'
}

Write-Host ''
Write-Host '✔ 完成。Cloudflare Pages 正在自动构建，约 1–2 分钟后生效：' -ForegroundColor Green
Write-Host '  https://rysta.pages.dev/c/pta/计算导论与程序设计2026习题集/' -ForegroundColor Green
Write-Host '  （PTA 下没有总览页，/c/pta/ 本身是 404；三个题集各有自己的入口页）' -ForegroundColor DarkGray
