# RepoReady

RepoReady checks a public GitHub repo before you share it. Paste a link and get a score out of 100, with a list of what to fix.

**Live demo:** https://repo-ready.onrender.com (the first load can take about a minute, because the free server sleeps when idle)

![RepoReady report page](docs/screenshots/report.png)

## The problem

Developers share repos for jobs, assignments and open source. Reviewers often find missing setup steps, no tests, or a committed `.env` file. RepoReady finds these first.

## Features

- **Scan** any public GitHub repo by pasting its link.
- **Report** with a score, 15 pass or fail checks, and fixes sorted by points.
- **Rescan** a repo in one click after fixing something.
- **Score trend** chart showing the last 20 scans of a repo.
- **Copy as Markdown**, to paste a report into a GitHub issue.
- **History** of past scans, with search, pages and delete.
- **Compare** two scans of the same repo to see what was fixed and what got worse.
- **Clear errors** for bad links, private, missing or empty repos, GitHub's request limit and timeouts.

### How the score works

| Area | Checks | Points |
|---|---|---|
| README | Exists (10), install steps (8), how to run (6), screenshot (6) | 30 |
| Safety | No committed `.env` (10), no private key files (5), `.gitignore` (5) | 20 |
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
  utils/        formatting, Markdown export, data loading hook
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
| `GET` | `/api/scans/:id/trend` | Get the last 20 scores of the same repo |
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

I used the **Code0** VS Code extension for the four tasks below: understanding the code, writing tests, finding bugs and building a feature. I checked its suggestions before committing them, and corrected the ones that were wrong. I also used Claude as a pair programmer, including for the first version of the app and for testing.

**[See how Code0 helped, with screenshots](docs/code0.md)**: the problem, the solution and the result for each task.

### 1. Understanding the scan flow

- **How Code0 helped:** It traced a scan from the React form through the API, GitHub service and scoring rules to MongoDB and the report page.
- **What was verified:** Its answer was compared with the code. The order and the error handling were right. It missed the Vite proxy and `app.js`, and it guessed a reason for the private repo message that the code does not support.
- **Outcome:** A map of the whole request before any code was changed.

### 2. Writing tests for scan comparison

- **How Code0 helped:** It planned and wrote 8 tests for `compareScans.js`. Its plan would not run at first because it could not find my local folder, so I continued in a new chat.
- **What was verified:** Four deliberate bugs were added to a copy of the code. The tests caught three. The missed case was a new check that fails.
- **Outcome:** I changed that test to cover the missed case and corrected a misleading test name.

### 3. Finding and fixing bugs in the rules

- **How Code0 helped:** It reported five cases that were scored wrongly, then fixed three and added 10 test cases.
- **What was verified:** All five examples were run and were real bugs. Two suggested fixes would have caused new mistakes, such as flagging `example.env` as a secret file, so I gave Code0 corrected instructions.
- **Outcome:** Files such as `backend.env` are now flagged, more run commands are recognised, and screenshots with "badge" in their name count.

### 4. Building the Copy as Markdown button

- **How Code0 helped:** It wrote the Markdown function and the button component, and added the button to the report page.
- **What was verified:** The copied text, the "Copied" message and the error message were tested in a browser. On a phone-sized screen the error was squeezed into a narrow column.
- **Outcome:** The layout was then fixed, and the button works on both screen sizes.

## Documentation

- [How Code0 helped](docs/code0.md): each task explained, with screenshots
- [Architecture](docs/architecture.md): how a scan works, the layers and the design decisions
- [Development log](docs/development-log.md): AI-assisted tasks, bugs, fixes and lessons

## Known limitations

- It checks that good practices are present, not that the code is good. One weak test still earns the test file points.
- README checks look for common English headings and commands, so unusual wording can be missed.
- Some test setups are missed, such as pytest configured only in `pyproject.toml`, and Ruby projects.
- Key files are found by name only, so a public certificate named `.pem` is flagged and a renamed key is missed.
- It checks the current files only. A `.env` file deleted in a later commit is not found.
- There is no login, so everyone using the same server shares one history.
- A scan makes 4 to 7 GitHub calls. Without a token, that allows roughly 8 to 15 scans an hour.
- For very large repos, GitHub sends only part of the file list. The report shows a warning.

## License

[MIT](LICENSE)
