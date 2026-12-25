import { Link, useParams } from 'react-router-dom';
import { getScan } from '../api/scans.js';
import { CheckTable } from '../components/CheckTable.jsx';
import { CopyReportButton } from '../components/CopyReportButton.jsx';
import { FixList } from '../components/FixList.jsx';
import { ErrorMessage, Loading } from '../components/Message.jsx';
import { RescanButton } from '../components/RescanButton.jsx';
import { ScoreSummary } from '../components/ScoreSummary.jsx';
import { ScoreTrend } from '../components/ScoreTrend.jsx';
import { formatDate } from '../utils/format.js';
import { useLoad } from '../utils/useLoad.js';

export function ReportPage() {
  const { id } = useParams();
  const { data: scan, error, loading } = useLoad((signal) => getScan(id, signal), [id]);

  if (loading) return <Loading>Loading report…</Loading>;
  if (error) return <ErrorMessage>{error}</ErrorMessage>;

  return (
    <>
      <div className="section-head">
        <h1>{scan.repoFullName}</h1>
        <RescanButton repoUrl={scan.repoUrl} />
      </div>
      {scan.description && <p>{scan.description}</p>}
      <p className="report-meta">
        <span>Scanned {formatDate(scan.createdAt)}</span>
        <a href={scan.repoUrl} target="_blank" rel="noreferrer">Open on GitHub</a>
      </p>
      <ScoreSummary scan={scan} />
      {scan.fileListIncomplete && (
        <p className="notice">
          This repo is very large, so GitHub sent only part of its file list.
          Some checks may be wrong.
        </p>
      )}
      <section>
        <div className="section-head">
          <h2>What to fix</h2>
          <CopyReportButton scan={scan} />
        </div>
        <FixList results={scan.results} />
      </section>
      <ScoreTrend scanId={scan._id} />
      <section>
        <h2>All checks</h2>
        <CheckTable results={scan.results} />
      </section>
      <p>
        <Link to={`/history?search=${encodeURIComponent(scan.repoFullName)}`}>
          See all scans of this repo
        </Link>
      </p>
    </>
  );
}
