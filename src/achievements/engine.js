import definitions from '../../config/achievements.json' with { type:'json' };
export function calculateAchievements(github, cultivation) {
  const metrics = {
    contributions: github.activity.contributions.total || 0,
    repositories: github.repositories.owned || 0,
    stars: github.repositories.stars || 0,
    longestStreak: cultivation.milestones.longestStreak || 0,
    releases: github.releases?.totalCount ?? github.releases?.length ?? 0
  };
  const unlocked = definitions.filter(item => metrics[item.metric] >= item.threshold).map(item => ({ ...item, unlockedAt: new Date().toISOString() }));
  return { schemaVersion:2, unlocked, total:definitions.length, unlockedCount:unlocked.length, meta:{calculatedAt:new Date().toISOString()} };
}
