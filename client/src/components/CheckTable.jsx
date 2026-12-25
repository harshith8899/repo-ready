function groupByArea(results) {
  const groups = new Map();
  for (const result of results) {
    groups.set(result.area, [...(groups.get(result.area) ?? []), result]);
  }
  return [...groups];
}

const sumPoints = (results) => results.reduce((sum, r) => sum + r.points, 0);

export function CheckTable({ results }) {
  return groupByArea(results).map(([area, checks]) => (
    <section key={area} className="area">
      <h3>
        {area}
        <span>
          {sumPoints(checks.filter((c) => c.passed))}/{sumPoints(checks)}
        </span>
      </h3>
      <ul>
        {checks.map((check) => (
          <li key={check.id}>
            <span className={`tag ${check.passed ? 'good' : 'poor'}`}>
              {check.passed ? 'Pass' : 'Fail'}
            </span>
            {check.label}
            <span className="points">{check.points} pts</span>
          </li>
        ))}
      </ul>
    </section>
  ));
}
