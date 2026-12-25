# Development log

What was done with AI tools, what was checked, which problems came up and what they taught. The README has a short summary.

RepoReady was built with Claude as a pair programmer, including the first version of the app. The four tasks below used the Code0 VS Code extension.

## Code0 tasks

### 1. Understanding the scan flow

- **Asked:** Trace a scan from the button click to the saved report, and explain what happens when the repo does not exist.
- **Result:** The order, main functions and 404 handling were correct.
- **Checked:** The answer was compared with the code. It had left out the Vite proxy and `app.js`. It also described the private repo message as a deliberate privacy choice, which the code does not say.
- **Lesson:** AI can describe code correctly and still guess the reason behind it.

### 2. Testing the scan comparison

- **Asked:** Write tests for `compareScans.js`.
- **Result:** Eight tests, which raised the total from 53 to 61.
- **Checked:** Four deliberate bugs were added to a copy of the code. The tests caught three. A new check that fails was not covered.
- **Changed:** That test now uses a failing check, and a test name with swapped labels was corrected.
- **Lesson:** Passing tests do not prove that the tests are good.

### 3. Finding bugs in the rules

- **Asked:** Find realistic repos that the rules score wrongly.
- **Result:** Five reports, and all five were real when run against the code.
- **Checked:** Two suggested fixes would have caused new mistakes. One flagged `example.env` as a secret file. Another treated any repo with a `pyproject.toml` as having a test command.
- **Changed:** Three bugs were fixed with corrected instructions, and 10 test cases were added, for 71 in total. The Python and Ruby test commands remain a known limitation.
- **Lesson:** A correct bug report can still come with a wrong fix.

### 4. Copy as Markdown button

- **Asked:** Add a button that copies the score and fixes as Markdown.
- **Result:** A Markdown function, a button component and a clear error message.
- **Checked:** Success and failure were tested in a browser. On a phone-sized screen the error was squeezed into a thin column.
- **Changed:** The CSS now puts the error on its own line.
- **Lesson:** Error states and small screens need testing too.

## Bugs found during development

| Problem | Cause | Fix |
|---|---|---|
| `sindresorhus/slugify` was reported as having no tests | The rule missed a `test.js` file in the main folder | Widened the pattern and added a test |
| A crafted README could freeze the server | The screenshot pattern had no length limits | Added limits, cut READMEs at 100,000 characters and added a test |
| 18 API tests failed with "Invalid URL" | `beforeEach` returned a function, which Vitest ran as cleanup | Added braces so that it returns nothing |

## Setup problems

| Problem | Cause | Fix |
|---|---|---|
| Code0 could not find the project | No folder was open in VS Code | Opened the `repo-ready` folder |
| Code0 would not run its plan | It had not matched the repo to the local copy | Used a new chat with the right folder open |
| Atlas answered "authentication failed" | The password still had `<` and `>` around it | Removed both signs |
