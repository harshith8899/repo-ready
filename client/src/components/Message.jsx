export function ErrorMessage({ children }) {
  return children ? <p className="error" role="alert">{children}</p> : null;
}

export function Loading({ children = 'Loading…' }) {
  return <p className="muted" role="status">{children}</p>;
}
