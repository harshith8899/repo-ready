const sumPoints = (checks) => checks.reduce((sum, check) => sum + check.points, 0);

// Turns the flat list of checks into one entry per area, with its points.
export function groupByArea(results) {
  const groups = new Map();
  for (const result of results) {
    groups.set(result.area, [...(groups.get(result.area) ?? []), result]);
  }
  return [...groups].map(([area, checks]) => ({
    area,
    checks,
    earned: sumPoints(checks.filter((check) => check.passed)),
    total: sumPoints(checks),
  }));
}
