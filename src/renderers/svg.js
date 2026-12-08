import fs from 'node:fs/promises';
import { readJson } from '../utils/io.js';

const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const fmt = n => Number(n || 0).toLocaleString('en-US');
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Number(n) || 0));
const palette = { gold:'#E9C879', jade:'#79D4C0', blue:'#83B8E8', violet:'#B7A2F5', rose:'#E6A6A0', ink:'#091426', panel:'#101F36', muted:'#A9B7CB', white:'#F4F0E7' };

function base({id,title,kicker,subtitle,height=260,accent=palette.gold,body=''}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-labelledby="title desc" style="font-family:'Noto Sans CJK SC','Microsoft YaHei',sans-serif">
  <title id="title">${esc(title)}</title><desc id="desc">${esc(subtitle)}</desc>
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#14243D"/><stop offset=".55" stop-color="#0B172A"/><stop offset="1" stop-color="#101B31"/></linearGradient>
    <linearGradient id="accent-${id}" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${accent}" stop-opacity=".35"/><stop offset=".5" stop-color="${accent}"/><stop offset="1" stop-color="${accent}" stop-opacity=".25"/></linearGradient>
    <radialGradient id="glow-${id}"><stop stop-color="${accent}" stop-opacity=".18"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    <pattern id="stars-${id}" width="72" height="58" patternUnits="userSpaceOnUse"><circle cx="8" cy="9" r="1" fill="#F5E8C5" opacity=".42"/><circle cx="49" cy="32" r=".8" fill="#F5E8C5" opacity=".3"/><circle cx="65" cy="7" r=".6" fill="#F5E8C5" opacity=".5"/></pattern>
  </defs>
  <rect x="8" y="8" width="984" height="${height-16}" rx="24" fill="url(#bg-${id})" stroke="${accent}" stroke-opacity=".48" stroke-width="1.4"/>
  <rect x="9" y="9" width="982" height="${height-18}" rx="23" fill="url(#stars-${id})" opacity=".7"/>
  <circle cx="900" cy="70" r="155" fill="url(#glow-${id})"/>
  <path d="M28 75 Q110 30 190 75 T350 75" fill="none" stroke="${accent}" stroke-opacity=".15"/>
  <path d="M28 ${height-35} Q180 ${height-75} 340 ${height-35} T650 ${height-35}" fill="none" stroke="${accent}" stroke-opacity=".12"/>
  <g transform="translate(38 35)"><circle cx="15" cy="15" r="14" fill="${accent}" fill-opacity=".13" stroke="${accent}" stroke-opacity=".65"/><text x="15" y="19" text-anchor="middle" font-size="9" font-weight="700" fill="${accent}">${({identity:"01",realm:"02",spirit:"03",roots:"04",constellation:"05",realms:"06",merit:"07",chronicle:"08"})[id] || "✦"}</text><text x="42" y="12" fill="${accent}" font-size="11" letter-spacing="3">${esc(kicker)}</text><text x="42" y="42" fill="${palette.white}" font-size="26" font-weight="700">${esc(title)}</text><text x="42" y="64" fill="${palette.muted}" font-size="12">${esc(subtitle)}</text></g>
  <path d="M38 116 H962" stroke="${accent}" stroke-opacity=".26"/><path d="M38 116 H220" stroke="url(#accent-${id})" stroke-width="2"/>
  ${body}
  <text x="960" y="${height-23}" text-anchor="end" fill="${palette.muted}" opacity=".52" font-size="9" letter-spacing="2">TIAN DAO · ${esc(id.toUpperCase())}</text>
  </svg>`;
}

function metric(x,y,label,value,color=palette.gold,sub='') {
 return `<g><text x="${x}" y="${y}" fill="${palette.muted}" font-size="12" letter-spacing="1.5">${esc(label)}</text><text x="${x}" y="${y+38}" fill="${color}" font-size="30" font-weight="700">${esc(value)}</text>${sub?`<text x="${x}" y="${y+59}" fill="${palette.muted}" font-size="11">${esc(sub)}</text>`:''}</g>`;
}

export async function renderAll() {
 const g=await readJson('data/current/github.json'), c=await readJson('data/current/cultivation.json'), p=await readJson('data/current/pet.json'), a=await readJson('data/current/achievements.json',{unlocked:[],total:0,unlockedCount:0});
 await fs.mkdir('images',{recursive:true});
 const account=g.account||{}, repos=g.repositories||{}, activity=g.activity||{}, cultivation=c.cultivation||{}, milestones=c.milestones||{}, pet=p.pet||{};

 // 01 · Identity: an editorial dossier rather than another generic card.
 const profileBody=`<g transform="translate(52 145)">${metric(0,0,'修行者 / CULTIVATOR',account.name||account.login||'匿名修士',palette.gold,`道号：${account.login||'未知'} · ${cultivation.realmName||'初入仙途'}`)}${metric(330,0,'开源星辉 / STARS',fmt(repos.stars),palette.jade,'累计获得的公开 Star')}${metric(590,0,'洞府 / REPOSITORIES',fmt(repos.total),palette.violet,'公开仓库总数')}</g><g transform="translate(52 238)"><text fill="${palette.muted}" font-size="11">以代码修道 · 以开源证道 · 以时间渡劫</text><text x="890" text-anchor="end" fill="${palette.gold}" font-size="11">道场已连接 · 数据源 GitHub</text></g>`;
 await fs.writeFile('images/profile.svg',base({id:'identity',title:'修行者档案',kicker:'01 · IDENTITY DOSSIER',subtitle:'个人道场 / 开源履历 / 天道记录',height:325,accent:palette.gold,body:profileBody}));

 // 02 · Realm: meditating cultivator is a separate hero art in README; this panel carries live realm data.
 const progress=clamp(cultivation.progress,0,100), barW=840*progress/100;
 const realmBody=`<g transform="translate(58 148)"><text fill="${palette.gold}" font-size="14" letter-spacing="2">CURRENT REALM</text><text y="54" fill="${palette.white}" font-size="38" font-weight="700">${esc(cultivation.realmName||'初入仙途')}</text><text y="82" fill="${palette.jade}" font-size="18">${esc(cultivation.stage||'炼气初期')} · 第 ${esc(cultivation.level||1)} 重</text><text x="835" y="12" text-anchor="end" fill="${palette.muted}" font-size="12">修为境界进度</text><text x="835" y="57" text-anchor="end" fill="${palette.gold}" font-size="36" font-weight="700">${progress.toFixed(1)}%</text><rect x="0" y="112" width="840" height="15" rx="7.5" fill="#263852"/><rect x="0" y="112" width="${barW}" height="15" rx="7.5" fill="url(#accent-realm)"/><circle cx="${barW}" cy="119.5" r="9" fill="${palette.gold}" stroke="#FFF0C6" stroke-width="2"/><text y="157" fill="${palette.muted}" font-size="12">${fmt(cultivation.experience)} EXP</text><text x="840" y="157" text-anchor="end" fill="${palette.muted}" font-size="12">下一境界目标 ${fmt(cultivation.nextLevelExperience)} EXP</text></g>`;
 await fs.writeFile('images/realm.svg',base({id:'realm',title:'境界 · 修行者当前道行',kicker:'02 · CULTIVATION REALM',subtitle:'境界随真实贡献成长，修为进度每日推演',height:345,accent:palette.gold,body:realmBody}));

 // 03 · Spirit beast: render all six evolution assets directly into the SVG.
 // The assets are embedded inline so GitHub's SVG sanitizer does not need external image URLs.
 const petConfig=await readJson('config/pet.json');
 const petGrowth=clamp(pet.growth,0,100);
 const unlockedPetForms=new Set(pet.unlockedForms||[]);
 const currentIndex=Math.max(0,petConfig.forms.findIndex(f=>f.id===pet.stage));
 const cards=[];
 for(let i=0;i<petConfig.forms.length;i++){
   const form=petConfig.forms[i], file=form.asset;
   let raw=await fs.readFile(file,'utf8');
   const inner=raw.replace(/^.*?<svg[^>]*>/s,'').replace(/<\/svg>\s*$/,'');
   const prefix=`pet${i}-`;
   const safeInner=inner.replace(/\bid="([^"]+)"/g,`id="${prefix}$1"`).replace(/url\(#([^\)]+)\)/g,`url(#${prefix}$1)`);
   const x=38+(i%3)*310, y=280+Math.floor(i/3)*240;
   const active=form.id===pet.stage, isUnlocked=unlockedPetForms.has(form.id);
   const stroke=active?palette.jade:(isUnlocked?palette.gold:'#53647B');
   cards.push(`<g transform="translate(${x} ${y})"><rect width="286" height="232" rx="17" fill="#0B192B" fill-opacity=".78" stroke="${stroke}" stroke-width="${active?2.5:1.1}" stroke-opacity="${active?1:.62}"/><path d="M14 43 H272" stroke="${stroke}" stroke-opacity=".35"/><circle cx="24" cy="23" r="13" fill="${stroke}" fill-opacity=".15" stroke="${stroke}"/><text x="24" y="27" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">0${i+1}</text><text x="48" y="29" fill="${palette.white}" font-size="16" font-weight="700">${esc(form.name)}</text><svg x="15" y="47" width="256" height="142" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid meet">${safeInner}</svg><text x="16" y="207" fill="${palette.muted}" font-size="10">${esc(form.description||'灵契进化形态')}</text><text x="270" y="207" text-anchor="end" fill="${active?palette.jade:(isUnlocked?palette.gold:palette.muted)}" font-size="10">${active?'当前形态':(isUnlocked?'已解锁':'未解锁')}</text>${active?`<rect x="0.8" y=".8" width="284.4" height="230.4" rx="16" fill="none" stroke="${palette.jade}" stroke-width="1" stroke-opacity=".65"/>`:''}</g>`);
 }
 const petBody=`<g transform="translate(48 132)"><text x="0" y="0" fill="${palette.jade}" font-size="12" letter-spacing="2">JADE EASTERN DRAGON · SPIRIT COMPANION</text><text x="0" y="43" fill="${palette.white}" font-size="31" font-weight="700">${esc(petConfig.name||'青玉')} · ${esc(petConfig.species||'青玉东方神龙')}</text><text x="0" y="70" fill="${palette.muted}" font-size="12">${esc(pet.formName||'灵兽初生')}　·　灵兽等级 ${esc(pet.level||1)}　·　成长经验 ${fmt(pet.experience)}</text><text x="890" y="42" text-anchor="end" fill="${palette.jade}" font-size="26" font-weight="700">${petGrowth.toFixed(1)}%</text><rect x="0" y="88" width="890" height="9" rx="4.5" fill="#263852"/><rect x="0" y="88" width="${890*petGrowth/100}" height="9" rx="4.5" fill="${palette.jade}"/><text x="0" y="117" fill="${palette.muted}" font-size="10">灵兽进化图鉴 · 六阶形态 · 当前形态高亮</text></g>${cards.join('')}`;
 await fs.writeFile('images/pet.svg',base({id:'spirit',title:'本命灵兽 · 青玉东方神龙',kicker:'03 · SPIRIT COMPANION',subtitle:'同一灵兽的六阶成长图鉴 · 形态随真实修为经验解锁',height:810,accent:palette.jade,body:petBody}));

 // 04 · Spirit roots / language spectrum.
 const langs=(g.languages||[]).slice(0,6); const colors=[palette.gold,palette.jade,palette.violet,palette.blue,palette.rose,'#B6C7D9'];
 const totalLang=langs.reduce((s,l)=>s+(Number(l.percentage)||0),0)||1; let offset=0;
 const ring=langs.map((l,i)=>{const pct=(Number(l.percentage)||0)/totalLang*100, dash=2*Math.PI*57*pct/100, seg=`<circle cx="145" cy="222" r="57" fill="none" stroke="${colors[i%colors.length]}" stroke-width="18" stroke-dasharray="${dash} ${358-dash}" stroke-dashoffset="-${offset}" transform="rotate(-90 145 222)"/>`;offset+=2*Math.PI*57*pct/100;return seg;}).join('');
 const langRows=langs.map((l,i)=>{const y=155+i*34;return `<circle cx="280" cy="${y-4}" r="5" fill="${colors[i%colors.length]}"/><text x="298" y="${y}" fill="${palette.white}" font-size="14">${esc(l.name)}</text><rect x="470" y="${y-12}" width="350" height="9" rx="4.5" fill="#263852"/><rect x="470" y="${y-12}" width="${350*clamp(l.percentage,0,100)/100}" height="9" rx="4.5" fill="${colors[i%colors.length]}"/><text x="850" y="${y}" text-anchor="end" fill="${palette.muted}" font-size="12">${Number(l.percentage||0).toFixed(1)}%</text>`}).join('');
 const rootBody=`${ring}<text x="145" y="216" text-anchor="middle" fill="${palette.white}" font-size="16" font-weight="700">灵根</text><text x="145" y="238" text-anchor="middle" fill="${palette.muted}" font-size="10">LANGUAGE</text>${langRows}<text x="280" y="365" fill="${palette.muted}" font-size="11">依据公开仓库语言字节数统计 · 非传统五行命理推断</text>`;
 await fs.writeFile('images/spirit-root.svg',base({id:'roots',title:'代码灵根 · 技术属性',kicker:'04 · SPIRITUAL ROOTS',subtitle:'以代码语言构成你的技术灵根图谱',height:405,accent:palette.violet,body:rootBody}));

 // 05 · Contribution constellation.
 const days=(activity.contributions?.daily||[]).slice(-364); const cols=52, rows=7, cell=11, gap=5, startX=72, startY=163;
 const maxCount=Math.max(1,...days.map(d=>Number(d.count)||0));
 const cells=days.map((d,i)=>{const col=Math.floor(i/7),row=i%7,level=clamp((Number(d.count)||0)/maxCount,0,1);const op=level===0?.12:.25+level*.75;return `<rect x="${startX+col*(cell+gap)}" y="${startY+row*(cell+gap)}" width="${cell}" height="${cell}" rx="3" fill="${palette.jade}" opacity="${op}"/>`;}).join('');
 const starBody=`<g>${cells}</g><g transform="translate(72 285)"><text fill="${palette.gold}" font-size="13">${fmt(activity.contributions?.total)} 次</text><text x="90" fill="${palette.muted}" font-size="12">年度贡献</text><text x="300" fill="${palette.jade}" font-size="13">${fmt(milestones.activeDays)} 天</text><text x="390" fill="${palette.muted}" font-size="12">活跃修行</text><text x="590" fill="${palette.violet}" font-size="13">${fmt(milestones.longestStreak)} 天</text><text x="680" fill="${palette.muted}" font-size="12">最长连续</text></g><text x="72" y="150" fill="${palette.muted}" font-size="11">近 364 日 · 每一颗星点代表一天的修行记录</text>`;
 await fs.writeFile('images/star-map.svg',base({id:'constellation',title:'天道星图 · 年度修行轨迹',kicker:'05 · CONTRIBUTION CONSTELLATION',subtitle:'将每日提交与贡献化作星辰轨迹',height:365,accent:palette.blue,body:starBody}));

 // 06 · Repository halls as individual plaques.
 const repoProfile=await readJson('config/profile.json');
 const excluded=new Set(repoProfile.excludeRepositories||[]);
 const featured=repoProfile.featuredRepositories||[];
 const eligible=(repos.items||[]).filter(r=>!excluded.has(r.name)&&!excluded.has(r.fullName));
 const topRepos=[...eligible].sort((a,b)=>{const ai=featured.indexOf(a.name),bi=featured.indexOf(b.name); if(ai!==-1||bi!==-1) return (ai===-1?999:ai)-(bi===-1?999:bi); return (b.stars||0)-(a.stars||0);}).slice(0,Number(repoProfile.maxFeaturedRepositories)||6);
 const repoRows=topRepos.map((r,i)=>{const y=158+i*43;return `<g><path d="M58 ${y+8} h18 l9 -9 h30 v30 h-57Z" fill="${palette.gold}" fill-opacity=".12" stroke="${palette.gold}" stroke-opacity=".5"/><text x="132" y="${y+5}" fill="${palette.white}" font-size="15" font-weight="600">${esc(r.name)}</text><text x="132" y="${y+23}" fill="${palette.muted}" font-size="11">${esc((r.description||'尚未留下洞府铭文').slice(0,66))}</text><text x="900" y="${y+7}" text-anchor="end" fill="${palette.gold}" font-size="13">✦ ${fmt(r.stars)}</text></g>`}).join('')||`<text x="58" y="170" fill="${palette.muted}" font-size="14">尚未发现公开洞府</text>`;
 await fs.writeFile('images/projects.svg',base({id:'realms',title:'洞天福地 · 开源项目',kicker:'06 · REPOSITORY REALMS',subtitle:'以项目为洞府，以开源为道场 · 按 Star 排序',height:390,accent:palette.gold,body:repoRows}));

 // 07 · Achievements as engraved talismans.
 const unlocked=(a.unlocked||[]).slice(0,8); const badges=unlocked.map((x,i)=>{const col=i%4,row=Math.floor(i/4),x0=58+col*225,y=155+row*92;return `<g transform="translate(${x0} ${y})"><path d="M0 0 h174 l20 22 v48 l-20 22 h-174 l-20 -22 v-48Z" fill="#152943" stroke="${palette.gold}" stroke-opacity=".55"/><circle cx="25" cy="45" r="15" fill="${palette.gold}" fill-opacity=".16" stroke="${palette.gold}"/><path d="M18 45 l5 5 10 -12" fill="none" stroke="${palette.gold}" stroke-width="2.5" stroke-linecap="round"/><text x="50" y="38" fill="${palette.gold}" font-size="13" font-weight="700">${esc(x.name)}</text><text x="50" y="58" fill="${palette.muted}" font-size="10">${esc(x.description||'天道印记')}</text></g>`}).join('');
 const achBody=badges||`<text x="58" y="180" fill="${palette.muted}" font-size="14">修行尚在途中，第一枚天道印记等待点亮。</text>`;
 await fs.writeFile('images/achievements.svg',base({id:'merit',title:'天道碑 · 修行成就',kicker:'07 · MERIT & ACHIEVEMENTS',subtitle:`已点亮 ${a.unlockedCount||0} / ${a.total||0} 枚印记`,height:365,accent:palette.rose,body:achBody}));

 // 08 · Annual chronicle, styled as a scroll.
 const profileConfig=await readJson('config/profile.json');
 const yearParts=new Intl.DateTimeFormat('en-CA',{timeZone:profileConfig.timezone||'Asia/Shanghai',year:'numeric'}).formatToParts(new Date());
 const currentYear=Number(yearParts.find(x=>x.type==='year')?.value||new Date().getUTCFullYear());
 let history={records:[]}; try { history=await readJson(`data/history/yearly/${currentYear}.json`); } catch {}
 const annualBody=`<g transform="translate(58 157)">${metric(0,0,'本年留痕 / SNAPSHOTS',fmt(history.records?.length||0),palette.gold,'已记录的每日推演')}${metric(300,0,'活跃修行 / ACTIVE DAYS',fmt(milestones.activeDays),palette.jade,'近一年活跃天数')}${metric(610,0,'最长闭关 / BEST STREAK',fmt(milestones.longestStreak),palette.violet,'连续修行纪录')}</g><path d="M58 250 Q500 220 940 250" fill="none" stroke="${palette.gold}" stroke-opacity=".35" stroke-width="2"/><text x="500" y="280" text-anchor="middle" fill="${palette.muted}" font-size="11">${currentYear} · 以日为卷，以年为篇</text>`;
 await fs.writeFile('images/annual.svg',base({id:'chronicle',title:'岁时长卷 · 修行年鉴',kicker:'08 · ANNUAL CHRONICLE',subtitle:'把每日积累，写成自己的修行年谱',height:330,accent:palette.violet,body:annualBody}));
}
