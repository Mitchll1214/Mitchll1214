const API = 'https://api.github.com/graphql';
async function graphql(query, variables, token) {
  const response = await fetch(API, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'tiandao-cultivation-chronicles/2.0' }, body: JSON.stringify({ query, variables }) });
  if (!response.ok) throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  const body = await response.json();
  if (body.errors?.length) throw new Error(`GitHub GraphQL: ${body.errors.map(x => x.message).join('; ')}`);
  return body.data;
}
const QUERY = `query($login:String!,$from:DateTime!,$to:DateTime!,$after:String){
  user(login:$login){ login name avatarUrl createdAt followers{totalCount} following{totalCount}
    contributionsCollection(from:$from,to:$to){ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions }
    repositories(first:100,after:$after,ownerAffiliations:OWNER,privacy:PUBLIC, orderBy:{field:UPDATED_AT,direction:DESC}){ totalCount pageInfo{hasNextPage endCursor} nodes{ nameWithOwner name description url stargazerCount forkCount updatedAt isFork primaryLanguage{name} languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}} releases(first:1){totalCount} } }
  }
}`;
export async function collectGitHub({ login, token, timezone = 'Asia/Shanghai' }) {
  if (!token) throw new Error('Missing GITHUB_TOKEN. Set it in your environment or GitHub Actions Secrets.');
  const to = new Date(); const from = new Date(to); from.setUTCDate(from.getUTCDate() - 364);
  let after = null, user = null, repos = [], pages = 0;
  do {
    const data = await graphql(QUERY, { login, from: from.toISOString(), to: to.toISOString(), after }, token);
    if (!data.user) throw new Error(`GitHub user not found: ${login}`);
    user = data.user; repos.push(...user.repositories.nodes); pages++;
    if (!user.repositories.pageInfo.hasNextPage) break;
    after = user.repositories.pageInfo.endCursor;
    if (pages >= 10) throw new Error('Repository pagination safety limit reached.');
  } while (true);
  const cal = user.contributionsCollection.contributionCalendar;
  const daily = cal.weeks.flatMap(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount })));
  const publicRepos = repos.filter(r => !r.isFork);
  const stars = repos.reduce((n, r) => n + r.stargazerCount, 0);
  const forks = repos.reduce((n, r) => n + r.forkCount, 0);
  const languages = new Map();
  for (const repo of repos) for (const edge of repo.languages.edges) languages.set(edge.node.name, (languages.get(edge.node.name) || 0) + edge.size);
  const totalBytes = [...languages.values()].reduce((a,b)=>a+b,0);
  const releaseCount = repos.reduce((n, r) => n + (r.releases?.totalCount || 0), 0);
  const languageStats = [...languages].map(([name, bytes]) => ({ name, bytes, percentage: totalBytes ? +(bytes / totalBytes * 100).toFixed(2) : 0 })).sort((a,b)=>b.bytes-a.bytes);
  return {
    schemaVersion: 2,
    account: { login: user.login, name: user.name || user.login, avatarUrl: user.avatarUrl, createdAt: user.createdAt, followers: user.followers.totalCount, following: user.following.totalCount },
    repositories: { total: repos.length, totalCount: user.repositories.totalCount, owned: publicRepos.length, stars, forks, items: repos.map(r => ({ name: r.name, fullName: r.nameWithOwner, description: r.description, url: r.url, stars: r.stargazerCount, forks: r.forkCount, updatedAt: r.updatedAt, isFork: r.isFork, primaryLanguage: r.primaryLanguage?.name || null })) },
    activity: { contributions: { total: cal.totalContributions, daily, period: 'rolling-365-days', timezone: 'GitHub calendar' }, contributionBreakdown: { commits: user.contributionsCollection.totalCommitContributions, pullRequests: user.contributionsCollection.totalPullRequestContributions, issues: user.contributionsCollection.totalIssueContributions, reviews: user.contributionsCollection.totalPullRequestReviewContributions } },
    languages: languageStats,
    releases: { totalCount: releaseCount },
    meta: { fetchedAt: new Date().toISOString(), status: 'success', source: 'github-graphql', complete: true, repositoryPages: pages, timezone }
  };
}
