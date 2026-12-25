import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createScan } from '../api/scans.js';
import { ErrorMessage, Loading } from './Message.jsx';

export function ScanForm() {
  const [repoUrl, setRepoUrl] = useState('');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!repoUrl.trim()) {
      setError('Paste a GitHub repo link first.');
      return;
    }
    setError('');
    setScanning(true);
    try {
      const scan = await createScan(repoUrl);
      navigate(`/reports/${scan._id}`);
    } catch (scanError) {
      setError(scanError.message);
      setScanning(false);
    }
  }

  return (
    <form className="scan-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="repo-url">GitHub repo link</label>
      <div className="field-row">
        <input
          id="repo-url"
          type="url"
          value={repoUrl}
          onChange={(event) => setRepoUrl(event.target.value)}
          placeholder="https://github.com/user/project"
          autoComplete="off"
          disabled={scanning}
        />
        <button type="submit" disabled={scanning}>
          {scanning ? 'Scanning…' : 'Scan repo'}
        </button>
      </div>
      {scanning && <Loading>Reading the repo from GitHub. This takes a few seconds.</Loading>}
      <ErrorMessage>{error}</ErrorMessage>
    </form>
  );
}
