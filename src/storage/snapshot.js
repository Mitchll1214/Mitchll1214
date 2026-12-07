import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson } from '../utils/io.js';
export async function saveHistory(github, cultivation, pet) {
  const year = new Date().getUTCFullYear();
  const file = `data/history/yearly/${year}.json`;
  const doc = await readJson(file, { schemaVersion:2, year, records:[] });
  const date = new Date().toISOString().slice(0,10);
  const row = { date, contributions:github.activity.contributions.total, commits:github.activity.contributionBreakdown.commits, stars:github.repositories.stars, repositories:github.repositories.total, realm:cultivation.cultivation.realmId, cultivationExp:cultivation.cultivation.experience, petStage:pet.pet.stage };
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
