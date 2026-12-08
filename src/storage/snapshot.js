import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson } from '../utils/io.js';
function localDateParts(date, timezone='Asia/Shanghai') {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return { year: Number(values.year), date: `${values.year}-${values.month}-${values.day}` };
}
export async function saveHistory(github, cultivation, pet) {
  const timezone = github.meta?.timezone || 'Asia/Shanghai';
  const { year, date } = localDateParts(new Date(), timezone);
  const file = `data/history/yearly/${year}.json`;
  const doc = await readJson(file, { schemaVersion:2, year, records:[] });
  const row = { date, contributions:github.activity.contributions.total, commits:github.activity.contributionBreakdown.commits, stars:github.repositories.stars, repositories:github.repositories.total, releases:github.releases?.totalCount || 0, realm:cultivation.cultivation.realmId, cultivationExp:cultivation.cultivation.experience, petStage:pet.pet.stage };
  const idx = doc.records.findIndex(x=>x.date===date);
  if (idx >= 0) doc.records[idx]=row; else doc.records.push(row);
  doc.records.sort((a,b)=>a.date.localeCompare(b.date));
  await writeJson(file,doc);
}
export async function readPrevious() { return readJson('data/current/github.json', null).catch(()=>null); }
export async function publishCurrent(github,cultivation,pet) {
  await fs.mkdir('data/current',{recursive:true});
  await writeJson('data/current/github.json',github);
  await writeJson('data/current/cultivation.json',cultivation);
  await writeJson('data/current/pet.json',pet);
  await saveHistory(github,cultivation,pet);
}
