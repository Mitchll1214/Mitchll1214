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
 const readme=`<!-- TIandao generated README -->\n<p align="center"><img src="./images/dao-world.svg" width="100%" alt="天道修仙录 · 修行者档案"/></p>\n<p align="center"><strong>以代码修道 · 以开源证道 · 以时间渡劫</strong></p>\n<p align="center"><a href="https://github.com/${profile.login}?tab=repositories">洞天福地</a> · <a href="https://github.com/${profile.login}?tab=stars">天道认可</a> · <a href="https://github.com/${profile.login}">本命道场</a></p>\n<p align="center"><sub>修为与图谱由 GitHub 公开数据自动推演 · 每日更新 · ${new Date().toISOString()}</sub></p>\n`;
 await (await import('node:fs/promises')).writeFile('README.md',readme);
}
async function verify(){
 const fs=await import('node:fs/promises');
 for(const f of ['dao-world','profile','realm','pet','spirit-root','star-map','projects','achievements','annual']){const s=await fs.readFile(`images/${f}.svg`,'utf8');if(!s.startsWith('<svg')||!s.includes('</svg>'))throw new Error(`Invalid SVG: ${f}`)}
 const r=await fs.readFile('README.md','utf8');if(!r.includes('images/dao-world.svg'))throw new Error('README missing dao-world image'); console.log('Generated assets verified.');
}
if(cmd==='collect') await collect();
else if(cmd==='cultivate') await cultivate();
else if(cmd==='validate') await validate();
else if(cmd==='render') await render();
else if(cmd==='verify') await verify();
else if(cmd==='build'){await collect();await validate();await cultivate();await render();await verify();}
else throw new Error(`Unknown command: ${cmd}`);
