import fs from 'node:fs/promises';
await fs.mkdir('.preview/images',{recursive:true});
for(const f of await fs.readdir('images')) await fs.copyFile(`images/${f}`,`.preview/images/${f}`);
const imgs=['profile','realm','pet','spirit-root','star-map','projects'];
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>天道修仙录 V2.0 · 本地预览</title><style>*{box-sizing:border-box}body{margin:0;background:#080f1d;color:#e7edf5;font:16px Inter,'Microsoft YaHei',sans-serif}.wrap{max-width:980px;margin:40px auto;padding:0 18px}header{padding:28px 0;color:#d8b66a;letter-spacing:3px}img{display:block;width:100%;margin:18px 0;border-radius:22px}small{color:#8d9aaf}</style><main class="wrap"><header>THE DAO CULTIVATION CHRONICLES<br><small>天道修仙录 · V2.0 本地预览</small></header>${imgs.map(x=>`<img src="/images/${x}.svg" alt="${x}">`).join('')}<p style="text-align:center;color:#d8b66a">以代码修道，以开源证道，以时间渡劫。</p></main></html>`;
await fs.writeFile('.preview/README.html',html);
