import { ScanForm } from '../components/ScanForm.jsx';

const AREAS = [
  ['README', 30, 'Install steps, how to run it, a screenshot'],
  ['Safety', 20, 'No committed .env or private key files, a .gitignore'],
  ['Tests', 20, 'Test files and a test command'],
  ['Setup', 15, 'Dependencies, a lock file, a .env.example'],
  ['Project basics', 15, 'License, description, commit history'],
];

export function HomePage() {
  return (
    <>
      <section className="intro">
        <h1>Check your repo before someone else does</h1>
        <p>
          Paste a public GitHub link. You get a score out of 100 and a list of
          what to fix, with the most valuable fixes first.
        </p>
        <ScanForm />
      </section>
      <section>
        <h2>Where the 100 points come from</h2>
        <ul className="areas">
          {AREAS.map(([name, points, details]) => (
            <li key={name}>
              <strong>{name}</strong>
              <span className="points">{points} pts</span>
              <span className="map-cells" aria-hidden="true">
                {Array.from({ length: points }, (_, index) => (
                  <span key={index} className="cell" />
                ))}
              </span>
              <span className="muted">{details}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
