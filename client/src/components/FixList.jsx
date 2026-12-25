export function FixList({ results }) {
  const fixes = results
    .filter((result) => !result.passed)
    .sort((a, b) => b.points - a.points);

  if (fixes.length === 0) {
    return <p>Every check passed. There is nothing to fix.</p>;
  }
  return (
    <ol className="fixes">
      {fixes.map((result) => (
        <li key={result.id}>
          <span className="gain">+{result.points}</span>
          {result.fix}
        </li>
      ))}
    </ol>
  );
}
