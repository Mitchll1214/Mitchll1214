export function validateSnapshot(s) {
  const errors = [];
  if (s?.schemaVersion !== 2) errors.push('Unsupported schemaVersion');
  if (!s?.account?.login) errors.push('Missing account.login');
  if (!Number.isFinite(s?.repositories?.total)) errors.push('Invalid repositories.total');
  if (!Array.isArray(s?.repositories?.items)) errors.push('Invalid repositories.items');
  if (!Array.isArray(s?.activity?.contributions?.daily)) errors.push('Invalid contribution daily series');
  if (!s?.meta?.complete || s?.meta?.status !== 'success') errors.push('Snapshot is not complete and successful');
  for (const d of s?.activity?.contributions?.daily || []) if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isFinite(d.count) || d.count < 0) errors.push(`Invalid daily contribution: ${d.date}`);
  return { valid: errors.length === 0, errors };
}
export function detectAnomalies(next, previous) {
  const warnings = [];
  if (!previous) return warnings;
  for (const key of ['total','stars','forks']) {
    const a = previous.repositories?.[key], b = next.repositories?.[key];
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b === 0) warnings.push(`repositories.${key} dropped to zero`);
  }
  if ((previous.repositories?.total || 0) > 0 && next.repositories.total === 0) warnings.push('Repository count unexpectedly became zero');
  return warnings;
}
