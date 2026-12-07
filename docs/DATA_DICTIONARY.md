# 数据字典

`data/current/github.json` 是采集快照；`cultivation.json` 与 `pet.json` 是派生数据。所有时间戳以 ISO-8601 UTC 保存。贡献日历日期由 GitHub 官方日历返回，不与 Asia/Shanghai 的本地日期统计混算。

`meta.status=success` 且 `meta.complete=true` 才允许进入正式计算。缺失、失败、缓存和真实数值 0 必须区分。
