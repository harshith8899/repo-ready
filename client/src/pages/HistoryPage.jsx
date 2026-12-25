import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { deleteScan, listScans } from '../api/scans.js';
import { ErrorMessage, Loading } from '../components/Message.jsx';
import { formatDate, scoreLevel } from '../utils/format.js';
import { useLoad } from '../utils/useLoad.js';

export function HistoryPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const page = Number(params.get('page')) || 1;
  const [selected, setSelected] = useState([]);
  const [deleteError, setDeleteError] = useState('');
  const [version, setVersion] = useState(0);
  const navigate = useNavigate();

  const { data, error, loading } = useLoad(
    (signal) => listScans({ search, page }, signal),
    [search, page, version],
  );

  const canCompare =
    selected.length === 2 && selected[0].repoFullName === selected[1].repoFullName;

  function handleSearch(event) {
    const text = event.target.value;
    setSelected([]);
    setParams(text ? { search: text } : {}, { replace: true });
  }

  function goToPage(nextPage) {
    setParams({ ...(search && { search }), page: String(nextPage) });
  }

  function toggle(scan) {
    setSelected((current) =>
      current.some((item) => item._id === scan._id)
        ? current.filter((item) => item._id !== scan._id)
        : [...current, scan].slice(-2),
    );
  }

  async function handleDelete(scan) {
    if (!window.confirm(`Delete this report for ${scan.repoFullName}?`)) return;
    setDeleteError('');
    try {
      await deleteScan(scan._id);
      setSelected((current) => current.filter((item) => item._id !== scan._id));
      if (data.scans.length === 1 && page > 1) goToPage(page - 1);
      else setVersion((current) => current + 1);
    } catch (requestError) {
      setDeleteError(requestError.message);
    }
  }

  return (
    <>
      <h1>History</h1>
      <div className="toolbar">
        <label htmlFor="search" className="visually-hidden">Search by repo name</label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={handleSearch}
          placeholder="Search by repo name"
          maxLength={100}
        />
        <button
          type="button"
          disabled={!canCompare}
          onClick={() =>
            navigate(`/compare?first=${selected[0]._id}&second=${selected[1]._id}`)
          }
        >
          Compare selected
        </button>
      </div>
      <p className="muted" role="status">
        {selected.length === 2 && !canCompare
          ? 'Those scans are of different repos. Select two of the same repo.'
          : 'Select two scans of the same repo to compare them.'}
      </p>
      <ErrorMessage>{error || deleteError}</ErrorMessage>
      {loading && !data && <Loading />}
      {data?.scans.length === 0 && (
        <p>
          {search ? 'No scans match that name.' : 'No scans yet.'}{' '}
          <Link to="/">Scan a repo</Link>
        </p>
      )}
      {data?.scans.length > 0 && (
        <ul className="history" aria-busy={loading}>
          {data.scans.map((scan) => (
            <li key={scan._id}>
              <input
                type="checkbox"
                aria-label={`Select ${scan.repoFullName}, ${formatDate(scan.createdAt)}`}
                checked={selected.some((item) => item._id === scan._id)}
                onChange={() => toggle(scan)}
              />
              <div>
                <Link to={`/reports/${scan._id}`}>{scan.repoFullName}</Link>
                <span className="muted">{formatDate(scan.createdAt)}</span>
              </div>
              <span className={`tag ${scoreLevel(scan.score).tone}`}>{scan.score}/100</span>
              <button
                type="button"
                className="quiet"
                aria-label={`Delete ${scan.repoFullName}, ${formatDate(scan.createdAt)}`}
                onClick={() => handleDelete(scan)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      {data?.totalPages > 1 && (
        <nav className="pager" aria-label="Pages">
          <button type="button" className="quiet" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </button>
          <span>Page {data.page} of {data.totalPages}</span>
          <button type="button" className="quiet" disabled={page >= data.totalPages} onClick={() => goToPage(page + 1)}>
            Next
          </button>
        </nav>
      )}
    </>
  );
}
