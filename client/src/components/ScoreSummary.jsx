import { scoreLevel } from '../utils/format.js';
import { PointsMap } from './PointsMap.jsx';

export function ScoreSummary({ scan }) {
  const { tone, text } = scoreLevel(scan.score);
  return (
    <div className="score">
      <div>
        <p className="score-number">
          {scan.score}<span>/100</span>
        </p>
        <p className={`tag ${tone}`}>{text}</p>
      </div>
      <PointsMap results={scan.results} />
    </div>
  );
}
