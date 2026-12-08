import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCultivation } from '../src/cultivation/engine.js';
import { calculatePet } from '../src/pet/engine.js';
import { validateSnapshot } from '../src/validators/validate.js';
import { streaks } from '../src/utils/dates.js';
import { calculateAchievements } from '../src/achievements/engine.js';
import { readFile } from 'node:fs/promises';
import cc from '../config/cultivation.json' with { type:'json' };
import pc from '../config/pet.json' with { type:'json' };
const mock={activity:{contributions:{total:200,daily:[{date:'2026-01-01',count:1},{date:'2026-01-02',count:2},{date:'2026-01-03',count:0},{date:'2026-01-04',count:1}]},contributionBreakdown:{pullRequests:2}},repositories:{stars:10,owned:3}};
test('streak calculation ignores inactive days and finds longest run',()=>{assert.deepEqual(streaks(mock.activity.contributions.daily),{activeDays:3,longestStreak:2});});
test('cultivation calculation is deterministic and bounded',()=>{const a=calculateCultivation(mock,cc),b=calculateCultivation(mock,cc);assert.equal(a.cultivation.experience,b.cultivation.experience);assert.ok(a.cultivation.level>=1&&a.cultivation.level<=9);assert.ok(a.cultivation.progress>=0&&a.cultivation.progress<=100);});
test('pet form unlock is derived from cultivation progress',()=>{const c=calculateCultivation(mock,cc);const p=calculatePet(c,pc);assert.ok(pc.forms.some(x=>x.id===p.pet.stage));});
test('snapshot validator rejects incomplete data',()=>{assert.equal(validateSnapshot({}).valid,false);});

test('all six configured spirit-beast stages have real SVG assets', async()=>{
  assert.equal(pc.forms.length,6);
  for (const form of pc.forms) {
    const svg=await readFile(new URL(`../${form.asset}`, import.meta.url),'utf8');
    assert.match(svg,/<svg[\s\S]*<\/svg>/);
  }
});

test('release achievement uses collected release totalCount',()=>{
  const github={activity:{contributions:{total:0}},repositories:{owned:0,stars:0},releases:{totalCount:1}};
  const cultivation={milestones:{longestStreak:0}};
  const result=calculateAchievements(github,cultivation);
  assert.ok(result.unlocked.some(x=>x.id==='first-release'));
});
