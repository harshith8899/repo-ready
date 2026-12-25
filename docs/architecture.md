# Architecture

How RepoReady works inside, and why it was built this way.

## What happens during a scan

1. `ScanForm.jsx` sends the link through `client/src/api/scans.js` as `POST /api/scans`.
2. In development, the Vite proxy passes `/api` calls from port 5173 to Express on port 5000.
3. `app.js` connects `/api/scans` to `scanRoutes.js`, which calls the `create` controller.
4. `scanService.createScan` runs the scan:
   1. `parseRepoUrl` checks the link and returns only the owner and repo name.
   2. `fetchRepoSnapshot` collects the repo details, file list, commits, README and `package.json` files from GitHub.
   3. `scoreRepo` runs every rule on that data and adds up the points.
   4. `Scan.create` saves the report in MongoDB.
5. The API answers with status 201, and React opens `/reports/:id`.

If the repo does not exist, `fetchRepoSnapshot` throws an error with status 404. Nothing is scored or saved, and the form shows the message.

## Layers

| Layer | Job |
|---|---|
| Routes | Choose which controller handles a URL |
| Controllers | Read the request and send the response |
| Services | Do the work: scan, list, compare and delete |
| Rules | Check one thing each and return pass or fail |
| Models | Describe what is stored in MongoDB |

## Decisions

| Decision | Reason | Downside |
|---|---|---|
| Collect all GitHub data before scoring | Rules can be tested without a network | A scan always makes all its calls |
| One small object per rule | A new check does not affect the others | Points must be rebalanced to total 100, which a test enforces |
| Save each scan as a new document | Two scans can be compared later | The history keeps growing |
| Copy rule labels and points into each report | Old reports stay correct when rules change | Some data is repeated |
| Always call `api.github.com`, never the typed address | Users cannot point the server at a private address (SSRF) | Only GitHub is supported |
| Limit the length of README patterns | An awkward README cannot freeze the server (ReDoS) | Very long image links are cut short |

## Errors

`AppError` carries a status code and a message that is safe to show. `errorHandler.js` sends it as JSON. Any other error is logged on the server, and the user sees a general message.

| Status | Meaning |
|---|---|
| 400 | Invalid link, ID or JSON |
| 404 | Repo, report or route not found |
| 413 | Request too large |
| 422 | The repo is empty |
| 429 | GitHub's request limit was reached |
| 502 / 504 | GitHub failed or took too long |
