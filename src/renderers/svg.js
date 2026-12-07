import fs from 'node:fs/promises';
import { readJson } from '../utils/io.js';

const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const fmt = n => Number(n || 0).toLocaleString('en-US');
const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || 0));
const colors = ['#D9B66F','#62C7BE','#A995E8','#78A9D5','#D58D72','#A9C7A0'];

function text(x,y,value,size=14,fill='#E9E4D8',weight=400,extra='') {
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="Inter, Noto Sans SC, Microsoft YaHei, sans-serif" font-size="${size}" font-weight="${weight}" ${extra}>${esc(value)}</text>`;
}
function line(x1,y1,x2,y2,opacity=.25) { return `<path d="M${x1} ${y1}H${x2}" stroke="#C9AE78" stroke-opacity="${opacity}"/>`; }
function starfield() {
  let out='';
  for(let i=0;i<72;i++) { const x=(i*137+41)%1000, y=(i*83+29)%650, r=i%9===0?1.8:.8; out+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#F4DFAE" opacity="${i%4===0?.8:.35}"/>`; }
  return out;
}
function mountains() {
  return `<path d="M0 430L95 335 150 385 250 260 340 370 430 285 525 390 625 250 730 365 820 285 920 375 1000 310V650H0Z" fill="#14283A"/><path d="M0 470L120 390 215 455 330 345 430 440 550 350 650 455 770 360 900 450 1000 390V650H0Z" fill="#0D1D2D"/><path d="M0 520Q180 470 330 515T650 500T1000 510V650H0Z" fill="#091522"/>`;
}
function dragon() {
  return `<g transform="translate(745 275)" opacity=".95"><path d="M-5 52C20 5 78 -15 116 13C137 28 140 58 118 72C96 87 64 70 58 50C52 33 70 19 88 26C103 32 101 48 90 54C115 49 133 29 125 7C154 22 168 53 153 80C139 107 103 115 72 100C42 85 25 101 6 121C17 88 2 79 -20 86C-7 74 -8 62 -5 52Z" fill="#C7A45E" fill-opacity=".13" stroke="#D8BD7C" stroke-opacity=".72" stroke-width="2"/><path d="M85 27L110 -8 113 34M67 31L47 -5 55 43M120 63Q153 75 168 56" fill="none" stroke="#D8BD7C" stroke-width="2"/><circle cx="108" cy="43" r="2.8" fill="#F5D995"/><path d="M-18 87Q-52 118 -77 103Q-52 97 -46 77" fill="none" stroke="#D8BD7C" stroke-width="2"/></g>`;
}
function sectionTitle(x,y,kicker,title) {
  return `${text(x,y,kicker,10,'#C5A96D',600,'letter-spacing="3"')}${text(x,y+29,title,22,'#F1E8D5',700)}${line(x,y+43,x+900,.3)}`;
}

export async function renderAll() {
  const g=await readJson('data/current/github.json');
  const c=await readJson('data/current/cultivation.json');
  const p=await readJson('data/current/pet.json');
  const a=await readJson('data/current/achievements.json',{unlocked:[],total:0,unlockedCount:0});
  await fs.mkdir('images',{recursive:true});

  const login=g.account.login || 'Cultivator';
  const displayName=g.account.name || login;
  const realm=c.cultivation.realmName || '炼气境';
  const stage=c.cultivation.stage || '初期';
  const progress=clamp(c.cultivation.progress,0,100);
  const petName=p.pet?.name || '龙仔';
  const petForm=p.pet?.formName || '灵兽初醒';
  const petGrowth=clamp(p.pet?.growth,0,100);
  const repos=[...(g.repositories.items||[])].sort((x,y)=>y.stars-x.stars).slice(0,5);
  const langs=(g.languages||[]).slice(0,6);
  const unlocked=(a.unlocked||[]).slice(0,6);
  const daily=g.activity.contributions.daily||[];
  const heat=daily.slice(-364);
  const totalContrib=g.activity.contributions.total||0;
  const activeDays=c.milestones.activeDays||0;
  const streak=c.milestones.longestStreak||0;
  const projectStartY=965;
  const projectsEndY=projectStartY+Math.max(1,repos.length)*45;
  const languageTitleY=projectsEndY+76;
  const languageStartY=languageTitleY+48;
  const languagesEndY=languageStartY+Math.max(1,langs.length)*25;
  const achievementTitleY=languagesEndY+76;
  const achievementStartY=achievementTitleY+78;
  const achievementRowsCount=Math.max(1,Math.ceil(unlocked.length/3));
  const footerY=achievementStartY+achievementRowsCount*66+38;
  const canvasHeight=footerY+38;
  const repoRows=repos.map((r,i)=>{
    const y=projectStartY+i*45;
    const desc=(r.description||'此洞府尚未留下简介').replace(/\s+/g,' ').slice(0,52);
    return `<g>${text(72,y,r.name,15,'#F1E8D5',600)}${text(72,y+20,desc,10,'#A6B0B9',400)}${text(840,y+5,`✦ ${fmt(r.stars)}`,12,'#D8B66F',600,'text-anchor="end"')}${text(925,y+5,r.primaryLanguage||'CODE',10,'#78BDB5',500,'text-anchor="end"')}${line(72,y+31,928,.13)}</g>`;
  }).join('');
  const langRows=langs.map((l,i)=>{
    const y=languageStartY+i*25, w=clamp(l.percentage,0,100)*3.6;
    return `${text(72,y,l.name,11,'#DCE1DF',500)}<rect x="235" y="${y-10}" width="360" height="5" rx="2.5" fill="#253544"/><rect x="235" y="${y-10}" width="${w}" height="5" rx="2.5" fill="${colors[i%colors.length]}"/>${text(625,y,`${Number(l.percentage||0).toFixed(1)}%`,10,'#B8C1C7',400)}`;
  }).join('');
  const achievementNodes=unlocked.map((v,i)=>{
    const x=72+(i%3)*292, y=achievementStartY+Math.floor(i/3)*66;
    return `<g><path d="M${x} ${y-18}l10 -10 10 10v24l-10 10-10-10Z" fill="#D8B66F" fill-opacity=".12" stroke="#C9A96A" stroke-opacity=".8"/>${text(x+29,y-1,v.name,12,'#E9D8AA',600)}${text(x+29,y+17,(v.description||'已达成').slice(0,23),9,'#9FAAB4',400)}</g>`;
  }).join('') || text(72,1520,'道途漫漫，首枚天道印记正在等待你。',12,'#9FAAB4');

  const heatCells=heat.map((d,i)=>{
    const col=i%52,row=Math.floor(i/52), level=clamp(d.count,0,12);
    const opacity=level===0?.12:Math.min(.95,.24+level*.065);
    const fill=level===0?'#60717C':level<3?'#477F7C':level<6?'#68B9A8':level<9?'#B5C77B':'#E4CB85';
    return `<rect x="${72+col*16}" y="${690+row*16}" width="10" height="10" rx="2" fill="${fill}" opacity="${opacity}"/>`;
  }).join('');

  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${canvasHeight}" viewBox="0 0 1000 ${canvasHeight}" role="img" aria-label="${esc(displayName)}的天道修仙录">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#101F30"/><stop offset=".52" stop-color="#0A1725"/><stop offset="1" stop-color="#07111B"/></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8D6D3F"/><stop offset=".48" stop-color="#F1D99B"/><stop offset="1" stop-color="#A7834E"/></linearGradient>
    <linearGradient id="jade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#A5D8C4"/><stop offset="1" stop-color="#3B8E83"/></linearGradient>
    <radialGradient id="moon"><stop stop-color="#F4E6BD" stop-opacity=".95"/><stop offset=".7" stop-color="#D8C18A" stop-opacity=".22"/><stop offset="1" stop-color="#D8C18A" stop-opacity="0"/></radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="14"/></filter>
    <pattern id="grain" width="90" height="90" patternUnits="userSpaceOnUse"><circle cx="8" cy="12" r=".7" fill="#DCC99B" opacity=".16"/><circle cx="58" cy="61" r=".6" fill="#DCC99B" opacity=".12"/></pattern>
  </defs>
  <rect width="1000" height="${canvasHeight}" fill="url(#sky)"/><rect width="1000" height="${canvasHeight}" fill="url(#grain)"/>
  ${starfield()}
  <circle cx="835" cy="172" r="120" fill="url(#moon)"/><circle cx="835" cy="172" r="48" fill="#E7D9B6" opacity=".82"/>
  <path d="M0 0H1000V20H0Z" fill="url(#gold)" opacity=".85"/>
  ${text(72,75,'THE DAO CULTIVATION CHRONICLES',11,'#D8B66F',600,'letter-spacing="4"')}
  ${text(72,143,'天 道 修 仙 录',44,'#F3EBD9',700,'letter-spacing="4"')}
  ${text(74,177,`${login}  /  ${c.profile?.title||'代码求道者'}  /  ${g.account.followers||0} FOLLOWERS`,11,'#AAB7C0',400,'letter-spacing="1.5"')}
  ${mountains()}${dragon()}
  <path d="M0 472Q240 420 500 466T1000 450" fill="none" stroke="#B79A63" stroke-opacity=".3"/>
  <g transform="translate(72 232)"><path d="M0 0H380L400 20V142H0Z" fill="#0A1722" fill-opacity=".68" stroke="#B99A61" stroke-opacity=".52"/><path d="M14 14H365" stroke="#D7B66D" stroke-opacity=".5"/>${text(24,43,'CURRENT REALM',9,'#C5A96D',600,'letter-spacing="2.5"')}${text(24,84,`${realm} · ${stage}`,26,'#F0DCA9',700)}${text(24,111,`${fmt(c.cultivation.experience)}  CULTIVATION EXP`,11,'#B7C2C8',500)}<rect x="24" y="122" width="330" height="5" rx="2.5" fill="#263746"/><rect x="24" y="122" width="${3.3*progress}" height="5" rx="2.5" fill="url(#gold)"/>${text(355,115,`${progress}%`,9,'#E0C989',500,'text-anchor="end"')}</g>
  <g transform="translate(540 250)"><circle cx="150" cy="68" r="92" fill="none" stroke="#B99A61" stroke-opacity=".24"/><circle cx="150" cy="68" r="78" fill="none" stroke="#B99A61" stroke-opacity=".48" stroke-dasharray="2 7"/><path d="M150 -22L163 55 228 68 163 81 150 158 137 81 72 68 137 55Z" fill="#D8B66F" fill-opacity=".08" stroke="#D8B66F" stroke-opacity=".65"/>${text(150,64,'道',32,'#E8D7A9',700,'text-anchor="middle"')}${text(150,91,'DAO',9,'#C7A66A',600,'text-anchor="middle" letter-spacing="3"')}</g>
  <rect x="0" y="490" width="1000" height="1170" fill="#08131F" fill-opacity=".93"/>
  <path d="M0 490Q250 465 500 490T1000 490" fill="none" stroke="#C7A66A" stroke-opacity=".55"/>
  ${text(72,550,'01  ·  天命档案',10,'#C5A96D',600,'letter-spacing="3"')}
  <g>${text(72,602,fmt(g.repositories.stars),34,'#F0DCA9',700)}${text(72,625,'STARS',9,'#A7B4BE',600,'letter-spacing="2"')}${line(250,570,250,630,.28)}${text(282,602,fmt(g.repositories.total),34,'#D6E7DF',700)}${text(282,625,'PUBLIC REPOSITORIES',9,'#A7B4BE',600,'letter-spacing="2"')}${line(530,570,530,630,.28)}${text(562,602,fmt(totalContrib),34,'#B9A8E8',700)}${text(562,625,'CONTRIBUTIONS · 365D',9,'#A7B4BE',600,'letter-spacing="2"')}${line(790,570,790,630,.28)}${text(820,602,fmt(g.repositories.forks),34,'#D9A98D',700)}${text(820,625,'FORKS',9,'#A7B4BE',600,'letter-spacing="2"')}</g>
  ${sectionTitle(72,665,'02  ·  星河轨迹','三百六十五日 · 修行星图')}
  ${heatCells}
  ${text(72,844,'LESS',9,'#84939D',500,'letter-spacing="1"')}${[0,1,2,3,4].map((n)=>`<rect x="116" y="834" width="10" height="10" rx="2" fill="${['#60717C','#477F7C','#68B9A8','#B5C77B','#E4CB85'][n]}" opacity="${n===0?.2:.85}"/>`).join('')}${text(190,844,'MORE',9,'#84939D',500,'letter-spacing="1"')}${text(928,844,`${fmt(totalContrib)} 次灵力流转`,10,'#CDB77E',500,'text-anchor="end"')}
  ${sectionTitle(72,890,'03  ·  洞天福地','已开辟的数字洞府')}
  ${text(928,925,'TOP PROJECTS  /  SORTED BY STARS',8,'#8797A1',500,'text-anchor="end" letter-spacing="1.5"')}
  ${repoRows || text(72,projectStartY,'尚未发现公开洞府。',12,'#AAB7C0')}
  ${sectionTitle(72,languageTitleY,'04  ·  灵根天赋','代码灵根 · 技术属性')}
  ${langRows || text(72,languageStartY,'灵根尚未显化。',12,'#AAB7C0')}
  ${sectionTitle(72,achievementTitleY,'05  ·  天道碑','已刻录的修行印记')}
  ${achievementNodes}
  <path d="M72 ${footerY}H928" stroke="#B99A61" stroke-opacity=".35"/>
  ${text(72,footerY+20,`本命灵兽 · ${petName} / ${petForm}  ·  成长 ${petGrowth}%`,9,'#A8C9BE',500)}
  ${text(928,footerY+20,`ACTIVE ${fmt(activeDays)} DAYS  ·  BEST STREAK ${fmt(streak)}`,9,'#CDB77E',500,'text-anchor="end"')}
  </svg>`;
  await fs.writeFile('images/dao-world.svg',svg);
  // Keep legacy filenames available for old links, but make them consistent visual entry points.
  for (const name of ['profile','realm','pet','spirit-root','star-map','projects','achievements','annual']) {
    await fs.writeFile(`images/${name}.svg`,svg);
  }
}
