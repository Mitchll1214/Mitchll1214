import { readJson, writeJson } from './utils/io.js';
import { collectGitHub } from './collectors/github.js';
import { validateSnapshot, detectAnomalies } from './validators/validate.js';
import { calculateCultivation } from './cultivation/engine.js';
import { calculatePet } from './pet/engine.js';
import { calculateAchievements } from './achievements/engine.js';
import { publishCurrent, readPrevious } from './storage/snapshot.js';
import { renderAll } from './renderers/svg.js';
const cmd=process.argv[2]||'build';
async function collect(){
 const profile=await readJson('config/profile.json');
 const previous=await readPrevious();
 const next=await collectGitHub({login:process.env.GITHUB_LOGIN||profile.login,token:process.env.GITHUB_TOKEN||process.env.PROFILE_TOKEN,timezone:profile.timezone});
 const check=validateSnapshot(next); if(!check.valid) throw new Error(check.errors.join('\n'));
 const warnings=detectAnomalies(next,previous); if(warnings.length) throw new Error(`Anomaly guard blocked publishing:\n${warnings.join('\n')}`);
 await writeJson('data/staging-github.json',next);
 console.log(`Collected ${next.repositories.total} repositories and ${next.activity.contributions.total} contributions.`);
}
async function cultivate(){
 const g=await readJson('data/staging-github.json');
 const cc=await readJson('config/cultivation.json'), pc=await readJson('config/pet.json');
 const c=calculateCultivation(g,cc), p=calculatePet(c,pc), a=calculateAchievements(g,c);
 await writeJson('data/staging-cultivation.json',c); await writeJson('data/staging-pet.json',p); await writeJson('data/staging-achievements.json',a);
}
async function validate(){
 const g=await readJson('data/staging-github.json'); const r=validateSnapshot(g);
 if(!r.valid) throw new Error(r.errors.join('\n')); console.log('Data validation passed.');
}
async function render(){
 // Promote staging snapshots only after collection and validation succeeded.
 const g=await readJson('data/staging-github.json'), c=await readJson('data/staging-cultivation.json'), p=await readJson('data/staging-pet.json'), a=await readJson('data/staging-achievements.json');
 await publishCurrent(g,c,p); await writeJson('data/current/achievements.json',a); await renderAll();
 const profile=await readJson('config/profile.json');
 const readme=`<!-- TIandao generated README -->
<p align="center"><strong>天道修仙录 · 以代码修道 · 以开源证道 · 以时间渡劫</strong></p>
<p align="center"><a href="https://github.com/${profile.login}?tab=repositories">洞天福地</a>　·　<a href="https://github.com/${profile.login}?tab=stars">天道认可</a>　·　<a href="https://github.com/${profile.login}">本命道场</a></p>

---

## 🏮 01 · 修行者档案
<p><sub>IDENTITY DOSSIER · 道号、道场与开源履历</sub></p>
<p align="center"><img src="./images/profile.svg" width="100%" alt="修行者档案"/></p>

## 🧘 02 · 境界修炼
<p><sub>CULTIVATION REALM · 修行者于仙山悟道，境界随真实贡献提升</sub></p>
<p align="center"><img src="./images/cultivator.png" width="100%" alt="修行者于云海仙山间静坐修炼"/></p>
<p align="center"><img src="./images/realm.svg" width="100%" alt="人物修炼境界与修为进度"/></p>

## 🐉 03 · 本命灵兽
<p><sub>SPIRIT COMPANION · 灵契共生，随修为逐步进化</sub></p>
<p align="center"><img src="./images/pet.svg" width="100%" alt="本命灵兽成长面板"/></p>

## ☯️ 04 · 代码灵根
<p><sub>SPIRITUAL ROOTS · 以公开仓库的代码语言构成技术灵根</sub></p>
<p align="center"><img src="./images/spirit-root.svg" width="100%" alt="技术灵根分布"/></p>

## ✨ 05 · 天道星图
<p><sub>CONTRIBUTION CONSTELLATION · 每日提交与贡献，皆为修行星辰</sub></p>
<p align="center"><img src="./images/star-map.svg" width="100%" alt="年度贡献星图"/></p>

## 🏯 06 · 洞天福地
<p><sub>REPOSITORY REALMS · 每个开源项目，都是一方洞府</sub></p>
<p align="center"><img src="./images/projects.svg" width="100%" alt="开源项目洞府榜"/></p>

## 🪷 07 · 天道碑
<p><sub>MERIT & ACHIEVEMENTS · 每一次突破，皆留下一枚修行印记</sub></p>
<p align="center"><img src="./images/achievements.svg" width="100%" alt="修行成就"/></p>

## 📜 08 · 岁时长卷
<p><sub>ANNUAL CHRONICLE · 以日为卷，以年为篇</sub></p>
<p align="center"><img src="./images/annual.svg" width="100%" alt="修行年鉴"/></p>

---
<p align="center"><sub>天道数据更新于 ${new Date().toISOString()} · <a href="https://github.com/${profile.login}">GitHub 本命道场</a></sub></p>
`;
 await (await import('node:fs/promises')).writeFile('README.md',readme);
}
async function verify(){
 const fs=await import('node:fs/promises');
 for(const f of ['profile','realm','pet','spirit-root','star-map','projects','achievements','annual']){const s=await fs.readFile(`images/${f}.svg`,'utf8');if(!s.startsWith('<svg')||!s.includes('</svg>'))throw new Error(`Invalid SVG: ${f}`)}
 const petConfig=await readJson('config/pet.json'); for(const form of petConfig.forms){await fs.access(form.asset)} const petSvg=await fs.readFile('images/pet.svg','utf8'); if(!petSvg.includes('六阶形态') || !petSvg.includes('青玉东方神龙')) throw new Error('Pet evolution gallery was not rendered'); const r=await fs.readFile('README.md','utf8');if(!r.includes('images/profile.svg')||!r.includes('images/cultivator.png')||!r.includes('## 🧘 02'))throw new Error('README missing modular sections'); await fs.access('images/cultivator.png'); console.log('Generated assets verified.');
}
if(cmd==='collect') await collect();
else if(cmd==='cultivate') await cultivate();
else if(cmd==='validate') await validate();
else if(cmd==='render') await render();
else if(cmd==='verify') await verify();
else if(cmd==='build'){await collect();await validate();await cultivate();await render();await verify();}
else throw new Error(`Unknown command: ${cmd}`);
