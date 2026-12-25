import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createScan } from '../api/scans.js';
import { ErrorMessage } from './Message.jsx';

export function RescanButton({ repoUrl }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleRescan() {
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
    <>
      <button type="button" onClick={handleRescan} disabled={scanning}>
        {scanning ? 'Scanning…' : 'Rescan'}
      </button>
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}
