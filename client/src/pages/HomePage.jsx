import { ScanForm } from '../components/ScanForm.jsx';

const AREAS = [
  ['README', 30, 'install steps, how to run it, a screenshot'],
  ['Safety', 20, 'no committed .env file, a .gitignore'],
  ['Tests', 20, 'test files and a test command'],
  ['Setup', 15, 'dependencies, a lock file, a .env.example'],
  ['Project basics', 15, 'license, description, commit history'],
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
        <h2>What gets checked</h2>
        <dl className="areas">
          {AREAS.map(([name, points, details]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{details}</dd>
              <dd className="points">{points} pts</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
