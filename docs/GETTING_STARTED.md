# 天道修仙录 V2.0 · 部署指南

## 1. 上传

- 将 ZIP 解压。
- 上传其中全部文件（包括 `.github` 隐藏目录）到与 GitHub 用户名同名的个人主页仓库，例如 `Mitchll1214/Mitchll1214`。
- 建议先在新分支验证，再合并到默认分支。

## 2. 开启 Actions 写权限

仓库 Settings → Actions → General → Workflow permissions，选择 **Read and write permissions** 并保存。工作流需要把生成后的 README、SVG 和 JSON 快照提交回仓库。

## 3. 首次运行

进入 Actions →「天道每日推演」→ Run workflow。默认使用 GitHub Actions 自动提供的 `GITHUB_TOKEN`。

如需采集额外私有仓库，可在 Settings → Secrets and variables → Actions 新建 `PROFILE_TOKEN`。建议使用 Fine-grained PAT，并只授予必要仓库的只读权限。不要把 Token 写入 JSON 或代码。

## 4. 本地预览

Node.js 22 或更新版本：

```bash
npm ci
npm test
npm run build:mock
npm run preview
```

浏览器打开 `http://localhost:4173`。模拟数据仅用于预览，不代表真实账号统计。

## 5. 运行真实数据采集

```bash
GITHUB_LOGIN=Mitchll1214 GITHUB_TOKEN=你的Token npm run build
```

Windows PowerShell 可先执行 `$env:GITHUB_LOGIN="Mitchll1214"` 和 `$env:GITHUB_TOKEN="你的Token"`。

## 6. 修改配置

- `config/profile.json`：用户名、道号、时区、精选仓库。
- `config/cultivation.json`：修为权重、九重境界阈值。
- `config/pet.json`：灵兽形态与成长阈值。
- `config/achievements.json`：成就条件。
- `config/theme.json`：色彩和基础视觉规范。

首次部署后建议先观察一周，再根据真实数据分布调整修为权重和境界阈值。
