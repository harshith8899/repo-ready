async function request(path = '', options) {
  let response;
  try {
    response = await fetch(`/api/scans${path}`, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Could not reach the server. Is it running?');
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.message ?? 'The server is not responding. Is it running?');
  }
  return data;
}

export const createScan = (repoUrl) =>
  request('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl }),
  });

export const listScans = ({ search, page }, signal) =>
  request(`?${new URLSearchParams({ search, page })}`, { signal });

export const getScan = (id, signal) =>
  request(`/${encodeURIComponent(id)}`, { signal });

export const getTrend = (id, signal) =>
  request(`/${encodeURIComponent(id)}/trend`, { signal });

export const deleteScan = (id) =>
  request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const compareScans = (first, second, signal) =>
  request(`/compare?${new URLSearchParams({ first, second })}`, { signal });
