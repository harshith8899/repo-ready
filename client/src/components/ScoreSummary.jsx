import { scoreLevel } from '../utils/format.js';

export function ScoreSummary({ score }) {
  const { tone, text } = scoreLevel(score);
  return (
    <div className={`score ${tone}`}>
      <p className="score-number">
        {score}<span>/100</span>
      </p>
      <div className="score-bar" aria-hidden="true">
        <div style={{ width: `${score}%` }} />
      </div>
      <p className="score-text">{text}</p>
    </div>
  );
}
