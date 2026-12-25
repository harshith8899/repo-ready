import { useEffect, useState } from 'react';
import { reportToMarkdown } from '../utils/reportToMarkdown.js';
import { ErrorMessage } from './Message.jsx';

export function CopyReportButton({ scan }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    setError('');
    try {
      await navigator.clipboard.writeText(reportToMarkdown(scan));
      setCopied(true);
    } catch {
      setCopied(false);
      setError('Could not copy the report. Select and copy the text yourself instead.');
    }
  }

  return (
    <>
      <button type="button" className="quiet" onClick={handleCopy}>
        {copied ? 'Copied' : 'Copy as Markdown'}
      </button>
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}
