# 部署说明

1. Node.js 22+。
2. 上传项目到与 GitHub 用户名同名的 Profile 仓库。
3. Settings → Actions → General → Workflow permissions → Read and write permissions。
4. Actions → 天道每日推演 → Run workflow。
5. 如需额外私有仓库权限，设置 `PROFILE_TOKEN` Secret；建议 Fine-grained PAT 且仅授予所需仓库的只读 Metadata/Contents 权限。
6. Actions 运行成功后，README 与 images/ 会自动提交。

如果使用 `GITHUB_TOKEN` 自动提交，GitHub 默认不会因该提交再次触发其他 push 工作流；本项目的定时和手动触发不受影响。


## 灵兽素材与进化图鉴

- 六个阶段的矢量素材位于 `assets/dragons/`，路径由 `config/pet.json` 管理。
- `npm run render` 会将六个阶段素材内嵌到 `images/pet.svg`，无需外部图片 URL。
- 当前形态由真实 GitHub 贡献计算出的灵兽经验决定；已解锁、当前形态和未解锁状态分别显示。
- 这些素材是手工绘制的渐变矢量奇幻插画，不是照片或电影级写实 CGI。若未来需要真正的写实生物质感，需要另行提供/采购六张统一角色设定的高分辨率图像素材。
