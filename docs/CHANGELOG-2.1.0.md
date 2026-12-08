# 天道修仙录 2.1.0

## 灵兽系统
- 将本命灵兽名称统一为「青玉 · 青玉东方神龙」。
- 重绘六个独立 SVG 阶段素材：灵兽蛋、幼年期、青鳞期、灵角期、金鳞期、五爪金龙。
- `images/pet.svg` 改为六阶段图鉴，内嵌素材，不依赖外部图片 URL；按真实经验标记已解锁、当前形态和未解锁阶段。
- 六阶段素材仍由 `config/pet.json` 配置，新增阶段描述。

## 数据与代码检查修正
- GitHub GraphQL 采集公开仓库 Release 总数，修复「首个 Release」成就长期无法解锁的问题。
- 修为协作属性和成就引擎兼容新的 Release 总数字段。
- 历史快照日期与年份改为按 `config/profile.json` 中的时区计算，避免 UTC 跨日导致记录写入错误年份。
- 项目展示现在读取 `featuredRepositories`、`excludeRepositories`、`maxFeaturedRepositories` 配置。
- `.gitignore` 增加本地预览和 staging 临时数据。
- 验证流程增加六个灵兽素材和图鉴生成检查。

## 验证
- `npm ci` 成功。
- `npm test`：6 项测试全部通过。
- `npm run build:mock`：完整模拟构建、渲染、校验成功。

## 素材说明
当前六张灵兽素材为手工绘制的渐变矢量奇幻插画，不是照片级或电影级 CGI。由于本次明确不使用图像生成，未伪称其为真实 CGI；若后续需要照片级质感，需要替换为统一角色设定的高分辨率图像素材。
