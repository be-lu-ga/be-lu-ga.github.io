#Requires -Version 5.1
<#
.SYNOPSIS
  一键更新个人知识库网站：刷新 PTA 状态 → 构建 → 提交 → 推送 → 等部署。

.DESCRIPTION
  把原本要手动跑的四步串起来。任何一步失败就停下并说明原因，绝不带着半成品推送。

    ① 刷新 PTA 做题状态   调 D:\日常学习\计算导论与程序设计\刷新PTA状态.bat
                          （会拉起 Edge 抓题集，需要已登录 PTA）
    ② 构建站点           npm run build（内含 sync，把 output\pta 拷进 docs\）
    ③ 提交与推送         git add -A / commit / push
    ④ 等部署             轮询 GitHub Actions，成功后再报线上地址

.EXAMPLE
  .\update-site.ps1                 # 完整流程
  .\update-site.ps1 -SkipPta        # 只更新笔记等内容，不刷新 PTA
  .\update-site.ps1 -DryRun         # 只显示将执行什么，不真的动
  .\update-site.ps1 -NoPush         # 做到构建+提交为止，不推送

.NOTES
  推送需要在「凭据管理器」里有可用的 GitHub 凭据（首次会弹窗）。
  本脚本不读取、不保存任何 token。
#>
[CmdletBinding()]
param(
  [switch]$SkipPta,      # 跳过第 ① 步
  [switch]$DryRun,       # 只演练
  [switch]$NoPush,       # 不推送
  [string]$SiteRoot = 'C:\Users\Rysta\Documents\deepseek-harness\default-workspace\c-kb',
  [string]$PtaBat = 'D:\日常学习\计算导论与程序设计\刷新PTA状态.bat',
  [string]$SiteUrl = 'https://be-lu-ga.github.io/'
)

$ErrorActionPreference = 'Stop'
$script:T0 = Get-Date
$script:StepNo = 0

function Say([string]$msg, [string]$color = 'Gray') { Write-Host $msg -ForegroundColor $color }
function Head([string]$msg) {
  $script:StepNo++
  Write-Host ''
  Write-Host ('-' * 62) -ForegroundColor DarkGray
  Say ("步骤 {0}／{1}  {2}" -f $script:StepNo, 4, $msg) 'Cyan'
  Write-Host ('-' * 62) -ForegroundColor DarkGray
}
function Fail([string]$msg) {
  Write-Host ''
  Write-Host ('✘ ' + $msg) -ForegroundColor Red
  Write-Host ''
  exit 1
}
function Ok([string]$msg) { Say ('  ✔ ' + $msg) 'Green' }
function Info([string]$msg) { Say ('    ' + $msg) 'DarkGray' }

# 调外部命令：用 cmd 风格调用，捕获输出与退出码
function Invoke-Step([string]$exe, [string[]]$argv, [string]$workdir) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $exe
  if ($argv) { $psi.Arguments = ($argv | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' ' }
  $psi.WorkingDirectory = $workdir
  $psi.UseShellExecute = $false
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $psi.StandardOutputEncoding = [Text.Encoding]::UTF8
  $psi.StandardErrorEncoding = [Text.Encoding]::UTF8
  $p = [Diagnostics.Process]::Start($psi)
  $out = $p.StandardOutput.ReadToEnd()
  $err = $p.StandardError.ReadToEnd()
  $p.WaitForExit()
  return [pscustomobject]@{ Code = $p.ExitCode; Out = $out; Err = $err }
}

Say ''
Say '  个人知识库 · 一键更新' 'White'
Say ("  仓库：{0}" -f $SiteRoot) 'DarkGray'
if ($DryRun) { Say '  模式：演练（不会真的改动任何东西）' 'Yellow' }

# ── 预检 ────────────────────────────────────────────────
if (-not (Test-Path -LiteralPath $SiteRoot)) { Fail "站点目录不存在：$SiteRoot" }
Push-Location $SiteRoot
try {
  $null = & git rev-parse --is-inside-work-tree 2>$null
  if ($LASTEXITCODE -ne 0) { Fail "不是 git 仓库：$SiteRoot" }
  $branch = (& git rev-parse --abbrev-ref HEAD).Trim()
  $remote = (& git config --get remote.origin.url).Trim()
  Info "当前分支：$branch"
  Info "远程地址：$remote"
  if ($branch -ne 'main') { Fail "当前分支是 $branch，脚本只对 main 生效。" }

  # ── ① 刷新 PTA ──────────────────────────────────────
  Head '刷新 PTA 做题状态'
  if ($SkipPta) {
    Say '    已跳过（-SkipPta）' 'Yellow'
  } elseif (-not (Test-Path -LiteralPath $PtaBat)) {
    Say ("    找不到刷新脚本：{0}" -f $PtaBat) 'Yellow'
    Say '    继续往下走（用 output\pta 里现有的状态）' 'Yellow'
  } elseif ($DryRun) {
    Info "会执行：$PtaBat"
  } else {
    Info '会拉起 Edge 抓取三个题集，需要已登录 PTA'
    Say ''
    # bat 里有 pause，用 /c 直接调内部的 ps1，避免停在「按任意键继续」
    $ps1 = Join-Path (Split-Path -Parent $PtaBat) 'refresh_pta_status.ps1'
    if (Test-Path -LiteralPath $ps1) {
      & pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File $ps1
      if ($LASTEXITCODE -ne 0) { Fail "刷新 PTA 状态失败（退出码 $LASTEXITCODE）。修复后重试，或用 -SkipPta 跳过。" }
    } else {
      & cmd /c "`"$PtaBat`""
      if ($LASTEXITCODE -ne 0) { Fail "刷新 PTA 状态失败（退出码 $LASTEXITCODE）。" }
    }
    Ok 'PTA 状态已刷新'
  }

  # ── ② 构建 ──────────────────────────────────────────
  Head '构建站点（含 sync：把 output\pta 拷进 docs\）'
  if ($DryRun) {
    Info '会执行：npm run build'
  } else {
    $npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
    if (-not $npm) { $npm = 'npm.cmd' }
    $r = Invoke-Step $npm @('run', 'build') $SiteRoot
    $tail = ($r.Out -split "`r?`n" | Where-Object { $_.Trim() } | Select-Object -Last 8)
    $tail | ForEach-Object { Info $_ }
    if ($r.Code -ne 0) {
      Say ''
      ($r.Out -split "`r?`n" | Select-Object -Last 30) | ForEach-Object { Say ('    ' + $_) 'DarkGray' }
      ($r.Err -split "`r?`n" | Select-Object -Last 20) | ForEach-Object { Say ('    ' + $_) 'DarkRed' }
      Fail "构建失败（退出码 $($r.Code)）。上面是最后一段输出。"
    }
    Ok '构建通过'
  }

  # ── ③ 提交与推送 ────────────────────────────────────
  Head '提交与推送'
  $changes = (& git status --porcelain | Where-Object { $_.Trim() })
  if (-not $changes) {
    Say '    没有内容变化，跳过提交。' 'Yellow'
  } else {
    $n = @($changes).Count
    Info "有 $n 个文件变化："
    @($changes) | Select-Object -First 8 | ForEach-Object { Info ('  ' + $_) }
    if ($n -gt 8) { Info ("  … 还有 {0} 个" -f ($n - 8)) }

    if ($DryRun) {
      Info '会执行：git add -A / git commit / git push'
    } else {
      & git add -A
      if ($LASTEXITCODE -ne 0) { Fail 'git add 失败。' }

      $stamp = (Get-Date).ToString('yyyy-MM-dd HH:mm')
      $msg = "更新内容 · $stamp"
      # 看看这次主要变了什么，写进提交信息
      $stat = (& git diff --cached --stat | Select-Object -Last 1)
      if ($stat) { $msg += "`n`n$($stat.Trim())" }
      $msgFile = Join-Path $env:TEMP ("c-kb-commit-{0}.txt" -f (Get-Date).ToString('yyyyMMddHHmmss'))
      [IO.File]::WriteAllText($msgFile, $msg, (New-Object Text.UTF8Encoding $false))
      & git commit -q -F $msgFile
      Remove-Item -LiteralPath $msgFile -Force -ErrorAction SilentlyContinue
      if ($LASTEXITCODE -ne 0) { Fail 'git commit 失败。' }
      Ok '已提交本地'

      if ($NoPush) {
        Say '    已跳过推送（-NoPush）。要上线请自己执行 git push。' 'Yellow'
      } else {
        Info '正在推送（首次可能需要输入账号与 token）…'
        & git push origin main
        if ($LASTEXITCODE -ne 0) {
          Fail "推送失败。常见原因：凭据过期。到 https://github.com/settings/tokens 生成新 token，再执行 git push。"
        }
        Ok '已推送到 GitHub'
      }
    }
  }

  # ── ④ 等部署 ────────────────────────────────────────
  Head '等待 GitHub Actions 部署'
  if ($DryRun -or $NoPush) {
    Say '    跳过（未推送）' 'Yellow'
  } else {
    $repoPath = ($remote -replace '^https://github\.com/', '' -replace '\.git$', '')
    Info "仓库：$repoPath"
    $deadline = (Get-Date).AddMinutes(6)
    $done = $false
    $conclusion = ''
    while ((Get-Date) -lt $deadline) {
      Start-Sleep -Seconds 10
      try {
        $runs = Invoke-RestMethod "https://api.github.com/repos/$repoPath/actions/runs?per_page=5" `
          -Headers @{ 'User-Agent' = 'c-kb-update'; Accept = 'application/vnd.github+json' } -TimeoutSec 20
        $mine = $runs.workflow_runs | Where-Object { $_.head_sha -eq (& git rev-parse HEAD).Trim() } | Select-Object -First 1
        if (-not $mine) { Info '  还没看到本次提交的运行…'; continue }
        Info ("  #{0} {1} {2}" -f $mine.run_number, $mine.status, $mine.conclusion)
        if ($mine.status -eq 'completed') { $done = $true; $conclusion = $mine.conclusion; break }
      } catch {
        Info '  查询状态失败（网络），稍后重试…'
      }
    }
    if (-not $done) {
      Say ''
      Say '  ⚠ 6 分钟内没等到部署结束。' 'Yellow'
      Say ("    自己看一眼：https://github.com/{0}/actions" -f $repoPath) 'Yellow'
    } elseif ($conclusion -eq 'success') {
      Ok '部署成功'
      Start-Sleep -Seconds 15
      Say ''
      Say ("  网站：{0}" -f $SiteUrl) 'White'
    } else {
      Fail "部署失败（$conclusion）。到 https://github.com/$repoPath/actions 看日志。"
    }
  }

  $secs = [int]((Get-Date) - $script:T0).TotalSeconds
  Say ''
  Say ('-' * 62) -ForegroundColor DarkGray
  Say ("  完成，用时 ${secs} 秒") 'Green'
  Say ''
} finally {
  Pop-Location
}
