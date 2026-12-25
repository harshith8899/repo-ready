# RepoReady

RepoReady checks a public GitHub repo before you share it. Paste a link and get a score out of 100, with a list of what to fix.

![RepoReady report page](docs/screenshots/report.png)

## The problem

Developers share repos for jobs, assignments and open source. Reviewers often find missing setup steps, no tests, or a committed `.env` file. RepoReady finds these first.

## Features

- **Scan** any public GitHub repo by pasting its link.
- **Report** with a score, 14 pass or fail checks, and fixes sorted by points.
- **History** of past scans, with search, pages and delete.
- **Compare** two scans of the same repo to see what was fixed and what got worse.
- **Clear errors** for bad links, private, missing or empty repos, GitHub's request limit and timeouts.

### How the score works

| Area | Checks | Points |
|---|---|---|
| README | Exists (10), install steps (8), how to run (6), screenshot (6) | 30 |
| Safety | No committed `.env` (15), `.gitignore` (5) | 20 |
| Tests | Test files (12), test command (8) | 20 |
| Setup | `.env.example` (5), dependency file (5), lock file (5) | 15 |
| Project basics | License (5), description (5), at least 5 commits (5) | 15 |

## Technologies

- **MongoDB** with Mongoose
- **Express 5** on **Node.js**
- **React 19** with React Router and Vite
- **Vitest**, **Supertest** and an in-memory MongoDB for tests

## Architecture

```mermaid
flowchart LR
  UI[React pages] -->|/api/scans| R[Routes]
  R --> C[Controllers]
  C --> S[Scan service]
  S --> G[GitHub service]
  G --> GH[(GitHub API)]
  S --> RU[Scoring rules]
  S --> M[Scan model]
  M --> DB[(MongoDB)]
```

```text
client/src
  api/          calls to the Express API
  components/   reusable parts of the page
  pages/        Home, Report, History, Compare
  utils/        date and score formatting, data loading hook
server/src
  config/       settings and database connection
  routes/       which URL runs which controller
  controllers/  read the request, send the response
  services/     scan logic and GitHub calls
  rules/        one small function per check
  models/       MongoDB document shape
  middleware/   ID validation and error handling
  utils/        link parsing, scan comparison, app errors
server/tests/   unit and API tests
```

The GitHub service collects all the data first. The rules only read that data, so they can be tested without a network. The server takes only the owner and repo name from a link and always calls `api.github.com`, never an address the user typed.

### API

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check that the API is running |
| `POST` | `/api/scans` | Scan a repo. Body: `{ "repoUrl": "https://github.com/user/project" }` |
| `GET` | `/api/scans?search=&page=` | List scans, 10 per page |
| `GET` | `/api/scans/:id` | Get one report |
| `DELETE` | `/api/scans/:id` | Delete one report |
| `GET` | `/api/scans/compare?first=&second=` | Compare two scans of the same repo |

## Installation

You need Node.js 22.12 or newer and a MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/harshith8899/repo-ready.git
cd repo-ready
npm run install:all
```

Copy `server/.env.example` to `server/.env` and fill it in:

| Setting | Required | Meaning |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `PORT` | No | API port. The React app expects the default, `5000` |
| `GITHUB_TOKEN` | No | Raises GitHub's limit from 60 to 5,000 calls an hour |

## Running the app

```bash
npm run dev
```

Open http://localhost:5173.

## Tests

```bash
npm test
```

The tests use a fake GitHub and a temporary database, so they need no settings. The first run downloads a MongoDB program for that database.

## Screenshots

| Scan | History |
|---|---|
| ![Scan page](docs/screenshots/home.png) | ![History page](docs/screenshots/history.png) |

## AI development experience

<!-- TODO: write this after doing the Code0 tasks. Describe only what really happened. -->

## Known limitations

- It checks that good practices are present, not that the code is good. One weak test still earns the test file points.
- README checks look for common English headings and commands, so unusual wording can be missed.
- It checks the current files only. A `.env` file deleted in a later commit is not found.
- There is no login, so everyone using the same server shares one history.
- A scan makes 4 to 7 GitHub calls. Without a token, that allows roughly 8 to 15 scans an hour.
- For very large repos, GitHub sends only part of the file list. The report shows a warning.

## License

[MIT](LICENSE)
