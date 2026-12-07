export function calculatePet(cultivation, config) {
  const exp = Math.round(cultivation.cultivation.experience * 0.16 + cultivation.milestones.activeDays * 2);
  let form = config.forms[0];
  for (const candidate of config.forms) if (exp >= candidate.threshold) form = candidate;
  const next = config.forms[config.forms.indexOf(form)+1];
  const progress = next ? Math.max(0,Math.min(100,(exp-form.threshold)/(next.threshold-form.threshold)*100)) : 100;
  return { schemaVersion:2, pet:{ id:'dragon-001',name:config.name,level:config.forms.indexOf(form)+1,stage:form.id,formName:form.name,experience:exp,nextLevelExperience:next?.threshold ?? form.threshold,growth:+progress.toFixed(1),asset:form.asset,mood:cultivation.milestones.activeDays ? 'cultivating' : 'peaceful',unlockedForms:config.forms.filter(x=>exp>=x.threshold).map(x=>x.id) }, meta:{calculatedAt:new Date().toISOString()} };
}
