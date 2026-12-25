import { groupByArea } from '../utils/groupByArea.js';

export function CheckTable({ results }) {
  return (
    <div className="check-table">
      {groupByArea(results).map(({ area, checks, earned, total }) => (
        <section key={area} className="area">
          <h3>
            {area}
            <span>{earned}/{total}</span>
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
      ))}
    </div>
  );
}
