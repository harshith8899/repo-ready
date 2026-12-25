import { Link, useSearchParams } from 'react-router-dom';
import { compareScans } from '../api/scans.js';
import { ErrorMessage, Loading } from '../components/Message.jsx';
import { ScoreSummary } from '../components/ScoreSummary.jsx';
import { formatDate } from '../utils/format.js';
import { useLoad } from '../utils/useLoad.js';

function ChangeList({ title, items, empty }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ul className="changes">
          {items.map((item) => (
            <li key={item.id}>
              {item.label}
              <span className="points">{item.points} pts</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ComparePage() {
  const [params] = useSearchParams();
  const first = params.get('first') ?? '';
  const second = params.get('second') ?? '';
  const { data, error, loading } = useLoad(
    (signal) => compareScans(first, second, signal),
    [first, second],
  );

  if (loading) return <Loading>Comparing scans…</Loading>;
  if (error) {
    return (
      <>
        <ErrorMessage>{error}</ErrorMessage>
        <Link to="/history">Choose scans from History</Link>
      </>
    );
  }

  const { before, after, scoreChange } = data;
  return (
    <>
      <h1>{after.repoFullName}</h1>
      <p>
        {scoreChange === 0
          ? 'The score did not change.'
          : `The score went ${scoreChange > 0 ? 'up' : 'down'} by ${Math.abs(scoreChange)}.`}
      </p>
      <div className="compare-scores">
        {[before, after].map((scan, index) => (
          <div key={scan._id}>
            <p className="muted">
              {index === 0 ? 'Before' : 'After'} · {formatDate(scan.createdAt)}
            </p>
            <ScoreSummary score={scan.score} />
            <Link to={`/reports/${scan._id}`}>Open report</Link>
          </div>
        ))}
      </div>
      <ChangeList title="Fixed" items={data.fixed} empty="Nothing was fixed between these scans." />
      <ChangeList title="Newly failing" items={data.broken} empty="Nothing got worse." />
      <ChangeList title="Still to fix" items={data.stillFailing} empty="Nothing left from the first scan." />
    </>
  );
}
