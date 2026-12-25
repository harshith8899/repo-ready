import { groupByArea } from '../utils/groupByArea.js';

// Draws every point as one square, so a lost check leaves a visible gap.
export function PointsMap({ results }) {
  return (
    <ul className="points-map">
      {groupByArea(results).map(({ area, checks, earned, total }) => (
        <li key={area}>
          <span className="map-area">{area}</span>
          <span className="map-cells" aria-hidden="true">
            {checks.map((check) => (
              <span key={check.id} className="map-check" title={`${check.label}: ${check.points} pts`}>
                {Array.from({ length: check.points }, (_, index) => (
                  <span key={index} className={check.passed ? 'cell' : 'cell lost'} />
                ))}
              </span>
            ))}
          </span>
          <span className="map-total">{earned}/{total}</span>
        </li>
      ))}
    </ul>
  );
}
