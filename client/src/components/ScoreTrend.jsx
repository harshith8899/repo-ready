import { Link } from 'react-router-dom';
import { getTrend } from '../api/scans.js';
import { formatDate } from '../utils/format.js';
import { useLoad } from '../utils/useLoad.js';
import { ErrorMessage } from './Message.jsx';

const GRID_LINES = [100, 50, 0];

// Labels open towards the middle of the chart.
const labelSide = (x) => (x < 50 ? 'opens-right' : 'opens-left');

export function ScoreTrend({ scanId }) {
  const { data, error } = useLoad((signal) => getTrend(scanId, signal), [scanId]);

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data || data.length < 2) return null; // One scan is not a trend.

  // Positions are percentages: x is the scan's place in order, y is its score.
  const points = data.map((scan, index) => ({
    ...scan,
    x: (index / (data.length - 1)) * 100,
    y: 100 - scan.score,
    label: `${scan.score}/100 on ${formatDate(scan.createdAt)}`,
  }));

  return (
    <section>
      <h2>Score trend</h2>
      <div className="trend">
        <div className="trend-plot">
          {GRID_LINES.map((value) => (
            <div key={value} className="trend-grid" style={{ top: `${100 - value}%` }}>
              <span>{value}</span>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={points.map(({ x, y }) => `${x},${y}`).join(' ')} />
          </svg>
          {points.map((point) => (
            <Link
              key={point._id}
              to={`/reports/${point._id}`}
              className={`trend-point ${labelSide(point.x)}`}
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              aria-label={point.label}
              aria-current={point._id === scanId ? 'page' : undefined}
            >
              <span aria-hidden="true">{point.label}</span>
            </Link>
          ))}
        </div>
        <p className="trend-dates">
          <span>{formatDate(points[0].createdAt)}</span>
          <span>{formatDate(points.at(-1).createdAt)}</span>
        </p>
      </div>
    </section>
  );
}
