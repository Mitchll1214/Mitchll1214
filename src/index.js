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
 const readme=`<!-- TIandao generated README -->\n<p align="center"><img src="./images/profile.svg" width="100%" alt="修仙者档案"/></p>\n<p align="center"><img src="./images/realm.svg" width="100%" alt="九重境界"/></p>\n<p align="center"><img src="./images/pet.svg" width="100%" alt="本命灵兽"/></p>\n<p align="center"><img src="./images/spirit-root.svg" width="100%" alt="五行灵根"/></p>\n<p align="center"><img src="./images/star-map.svg" width="100%" alt="天道星图"/></p>\n<p align="center"><img src="./images/projects.svg" width="100%" alt="洞府天地"/></p>\n<p align="center"><img src="./images/achievements.svg" width="100%" alt="渡劫成就"/></p>\n<p align="center"><img src="./images/annual.svg" width="100%" alt="修行年鉴"/></p>\n<p align="center">以代码修道，以开源证道，以时间渡劫。</p>\n<p align="center"><sub>天道数据更新于 ${new Date().toISOString()} · <a href="https://github.com/${profile.login}">GitHub</a></sub></p>\n`;
 await (await import('node:fs/promises')).writeFile('README.md',readme);
}
async function verify(){
 const fs=await import('node:fs/promises');
 for(const f of ['profile','realm','pet','spirit-root','star-map','projects','achievements','annual']){const s=await fs.readFile(`images/${f}.svg`,'utf8');if(!s.startsWith('<svg')||!s.includes('</svg>'))throw new Error(`Invalid SVG: ${f}`)}
 const r=await fs.readFile('README.md','utf8');if(!r.includes('images/profile.svg'))throw new Error('README missing profile image'); console.log('Generated assets verified.');
}
if(cmd==='collect') await collect();
else if(cmd==='cultivate') await cultivate();
else if(cmd==='validate') await validate();
else if(cmd==='render') await render();
else if(cmd==='verify') await verify();
else if(cmd==='build'){await collect();await validate();await cultivate();await render();await verify();}
else throw new Error(`Unknown command: ${cmd}`);
