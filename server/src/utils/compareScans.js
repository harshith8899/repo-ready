// Matches checks by id and groups them by what changed between two scans.
export function compareScans(before, after) {
  const earlier = new Map(before.results.map((r) => [r.id, r.passed]));
  const changes = { fixed: [], broken: [], stillFailing: [] };

  for (const result of after.results) {
    const passedBefore = earlier.get(result.id);
    if (result.passed && passedBefore === false) changes.fixed.push(result);
    if (!result.passed && passedBefore === true) changes.broken.push(result);
    if (!result.passed && passedBefore === false) {
      changes.stillFailing.push(result);
    }
  }
  return { scoreChange: after.score - before.score, ...changes };
}
