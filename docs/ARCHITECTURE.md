# 架构说明

Pipeline：GitHub GraphQL → Collector → Snapshot validation → Cultivation/Pet engines → SVG renderer → README → Git commit。

核心边界：采集器只负责外部数据；计算引擎只接收标准化快照；渲染器只读取已计算结果。任何采集失败或校验失败都不得覆盖正式快照。

V2.0 当前使用 JSON 文件快照，不引入数据库。未来如需更丰富的历史补采、跨年回放或多用户运行，可替换 Storage Adapter，不应改动领域计算逻辑。
