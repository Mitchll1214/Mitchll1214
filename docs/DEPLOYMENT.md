# 部署说明

1. Node.js 22+。
2. 上传项目到与 GitHub 用户名同名的 Profile 仓库。
3. Settings → Actions → General → Workflow permissions → Read and write permissions。
4. Actions → 天道每日推演 → Run workflow。
5. 如需额外私有仓库权限，设置 `PROFILE_TOKEN` Secret；建议 Fine-grained PAT 且仅授予所需仓库的只读 Metadata/Contents 权限。
6. Actions 运行成功后，README 与 images/ 会自动提交。

如果使用 `GITHUB_TOKEN` 自动提交，GitHub 默认不会因该提交再次触发其他 push 工作流；本项目的定时和手动触发不受影响。
