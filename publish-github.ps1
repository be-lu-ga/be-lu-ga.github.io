#Requires -Version 5.1
<#
.SYNOPSIS
  把 c-kb 推送到 GitHub 并开启 GitHub Pages。

.DESCRIPTION
  建仓库 rysta-knowledge-hub → 配 origin → 推送 main → Pages 发布源设为 Actions。
  需要一份有效的 classic token（勾选 repo + workflow）。

.EXAMPLE
  $env:GH_TOKEN = 'ghp_xxx'; pwsh -NoProfile -File .\publish-github.ps1

.EXAMPLE
  pwsh -NoProfile -File .\publish-github.ps1 -Token ghp_xxx
#>
[CmdletBinding()]
param(
  [string]$Token = $env:GH_TOKEN,
  [string]$Owner = 'be-lu-ga',
  [string]$Repo  = 'rysta-knowledge-hub',
  [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'
if (-not $Token) { throw '缺少 token：设置 $env:GH_TOKEN 或传 -Token。' }

$root = $PSScriptRoot
$api  = 'https://api.github.com'
$hdr  = @{
  Authorization = "token $Token"
  Accept        = 'application/vnd.github+json'
  'User-Agent'  = 'c-kb-publish'
}

function Invoke-GitHub([string]$Method, [string]$Path, $Body) {
  $p = @{ Uri = "$api$Path"; Method = $Method; Headers = $hdr }
  if ($Body) { $p.Body = ($Body | ConvertTo-Json -Depth 5); $p.ContentType = 'application/json' }
  Invoke-RestMethod @p
}

# 1) 校验 token
$me = Invoke-GitHub GET '/user'
if ($me.login -ne $Owner) { throw "token 属于 $($me.login)，与 Owner=$Owner 不符。" }
"认证通过：$($me.login)"

# 2) 建仓库（已存在则跳过）
$exists = $true
try { $null = Invoke-GitHub GET "/repos/$Owner/$Repo" } catch { $exists = $false }
if ($exists) {
  "仓库已存在：$Owner/$Repo"
} else {
  $null = Invoke-GitHub POST '/user/repos' @{
    name        = $Repo
    description = '个人知识库：按课程组织的笔记、题解与复习资料（VitePress）'
    private     = $false
    has_issues  = $false
    has_wiki    = $false
  }
  "已创建仓库：$Owner/$Repo"
}

# 3) 配 remote 并推送
Push-Location $root
try {
  $remote = "https://x-access-token:$Token@github.com/$Owner/$Repo.git"
  $has = git remote 2>$null
  if ($has -contains 'origin') { git remote set-url origin $remote } else { git remote add origin $remote }

  git rev-parse --verify --quiet $Branch *> $null
  if ($LASTEXITCODE -ne 0) { throw "本地没有分支 $Branch，先提交再发布。" }

  git push -u origin $Branch 2>&1 | ForEach-Object { "  $_" }
  if ($LASTEXITCODE -ne 0) { throw "推送失败（退出码 $LASTEXITCODE）。" }

  # 推送完把带 token 的 remote 换回干净地址，避免 token 留在 .git/config
  git remote set-url origin "https://github.com/$Owner/$Repo.git"
  "推送完成"
} finally { Pop-Location }

# 4) Pages 发布源设为 Actions
try {
  $null = Invoke-GitHub POST "/repos/$Owner/$Repo/pages" @{ build_type = 'workflow' }
  'Pages 已启用（build_type=workflow）'
} catch {
  try {
    $null = Invoke-GitHub PUT "/repos/$Owner/$Repo/pages" @{ build_type = 'workflow' }
    'Pages 已切换为 Actions 发布'
  } catch {
    Write-Warning "Pages 自动配置失败，请到仓库 Settings → Pages 手动把 Source 设为 GitHub Actions。$($_.Exception.Message)"
  }
}

"站点地址：https://$Owner.github.io/"
'首次部署由 Actions 执行，约 1–3 分钟；进度看仓库的 Actions 标签页。'
