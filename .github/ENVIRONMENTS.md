# Rysta 环境与发布规则（T3.3 三环境收敛）

Rysta 2.0 采用三个相互隔离的发布环境。任何改动都必须遵守本文的分支与触发规则。

## 环境一览

| 环境 | 地址 | 托管 | 职责 | 触发 |
| --- | --- | --- | --- | --- |
| Production | https://rysta.pages.dev | Cloudflare Pages 项目 `rysta` | 唯一正式生产站 | `push main` → `.github/workflows/deploy-cloudflare-pages.yml` |
| Preview | https://feature-rysta-2-0.rysta-preview.pages.dev | Cloudflare Pages 项目 `rysta-preview` | 开发与验收（按分支别名） | `push feature/**` → `.github/workflows/deploy-preview.yml` |
| Archive | https://be-lu-ga.github.io/rysta-knowledge-hub/ | GitHub Pages（`built`，来源 `main` 分支 workflow） | 历史归档，冻结不再更新 | 仅 `workflow_dispatch`（`.github/workflows/pages-archive.yml`） |

## 规则

1. **只有 `main` 能进 Production。** `deploy-cloudflare-pages.yml` 的触发分支是 `[main]`；feature 分支不存在任何指向 `rysta` 项目的部署路径。
2. **feature 分支只进 Preview。** `deploy-preview.yml` 只监听 `feature/**`，部署目标固定为 `rysta-preview`，并使用 `--branch "${{ github.ref_name }}"` 维护分支别名。
3. **Archive 不再自动更新。** `deploy.yml` 已移除 `push` 触发；最后一次自动部署（`0c26ee5`）的静态产物继续由 GitHub Pages 提供。需要重建归档时才手动 dispatch。
4. **两个 Cloudflare 项目相互独立。** Production 使用 `rysta`，Preview 使用 `rysta-preview`；两者路由、索引与部署历史互不共享。
5. **凭据只存 GitHub Actions secrets。** `CLOUDFLARE_API_TOKEN`（Account → Cloudflare Pages → Edit）与 `CLOUDFLARE_ACCOUNT_ID` 不写入仓库、日志或文档。
6. **不改生产业务内容。** 环境收敛只改 CI/文档；正式站内容与路由由已验收的 T3.2 构建保证。

## 本地与 CI 命令

```powershell
# 本地构建（CI 同款）
npm ci
npm run build:docs

# 手动部署（仅在需要时；正常走 GitHub Actions）
npx wrangler@4.171.1 pages deploy docs/.vitepress/dist `
  --project-name rysta --branch main --commit-hash <sha>
```

## 历史备注

- Cloudflare 账号的 Pages 原生 GitHub 集成不可用（`8000069` / `8000011`），因此 Production/Preview 均由 GitHub Actions + wrangler 部署。
- 旧 GitHub Pages 站点保留可访问，待后续决定是否彻底归档或重定向。
