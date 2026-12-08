import { streaks } from '../utils/dates.js';
export function calculateCultivation(github, config) {
  const daily = github.activity.contributions.daily;
  const { activeDays, longestStreak } = streaks(daily);
  const contributions = github.activity.contributions.total || 0;
  const stars = github.repositories.stars || 0;
  const repos = github.repositories.owned || 0;
  const prs = github.activity.contributionBreakdown.pullRequests || 0;
  const releases = github.releases?.totalCount ?? github.releases?.length ?? 0;
  // Logarithmic components prevent old accounts or popular repositories dominating indefinitely.
  const development = Math.round(Math.log1p(contributions) * 1000);
  const consistency = Math.round(Math.log1p(activeDays) * 600 + Math.log1p(longestStreak) * 150);
  const creation = Math.round(Math.log1p(repos) * 700);
  const influence = Math.round(Math.log1p(stars) * 450);
  const collaboration = Math.round(Math.log1p(prs + releases) * 500);
  const a = { development, consistency, creation, influence, collaboration };
  const raw = Object.entries(a).reduce((sum,[k,v]) => sum + v * (config.weights[k] || 0), 0);
  const experience = Math.round(raw);
  const realms = config.realms;
  let index = 0;
  for (let i=0;i<realms.length;i++) if (experience >= realms[i].threshold) index=i;
  const realm = realms[index], next = realms[index+1];
  const base = realm.threshold, ceiling = next?.threshold ?? (base + 60000);
  const progress = Math.max(0, Math.min(100, (experience-base)/(ceiling-base)*100));
  const stageIndex = Math.min(8, Math.floor(progress / (100/9)));
  return { schemaVersion:2, cultivation:{ realmId:realm.id, realmName:realm.name, stage:config.stages[stageIndex], level:index+1, experience, nextLevelExperience:ceiling, progress:+progress.toFixed(1) }, attributes:a, milestones:{ activeDays,longestStreak,totalContributions:contributions,totalStars:stars,totalRepositories:repos }, meta:{ calculatedAt:new Date().toISOString(),formulaVersion:config.formulaVersion } };
}
