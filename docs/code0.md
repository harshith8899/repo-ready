# How Code0 helped me build RepoReady

I used the Code0 VS Code extension for four tasks. For each one, this page shows the problem, what Code0 did, what was wrong or missing, and the result.

I also used Claude as a pair programmer. It built the first version of the app and helped me test Code0's answers.

| Task | Problem | Result |
|---|---|---|
| [1. Understand the code](#1-understand-the-code) | I needed to follow a scan through the whole app | A step-by-step map of a scan |
| [2. Write tests](#2-write-tests) | The scan comparison had no tests of its own | 8 new tests |
| [3. Find bugs](#3-find-bugs) | Some repos could be scored wrongly | 5 real bugs found, 3 fixed |
| [4. Build a feature](#4-build-a-feature) | Reports could not be shared easily | A Copy as Markdown button |

## 1. Understand the code

**Problem:** A scan passes through React, Express, the GitHub API and MongoDB. I needed to understand that path before changing anything.

**What Code0 did:** It traced a scan from the button click to the saved report, and explained what happens when a repo does not exist.

**What was wrong or missing:** The order and the error handling were correct. It left out the Vite proxy and `app.js`, and it guessed a reason for the private repo message that the code does not support.

**Result:** I had a map of the whole request. The corrected flow is in [architecture.md](architecture.md).

## 2. Write tests

**Problem:** `compareScans.js` decides which checks were fixed, broken or still failing between two scans. It had no test file of its own.

I changed `=== true` to `=== false` on line 9 to see whether the existing tests would notice. One test failed, and I then undid the change.

![One test fails after a deliberate bug in compareScans.js](code0/task2-deliberate-bug.png)

*The deliberate bug on line 9, with 1 failed and 52 passed. An unrelated tab on the left is hidden.*

**What Code0 did:** It wrote a plan with six kinds of test case and waited for my approval.

![Code0's plan for the compareScans tests](code0/task2-plan.png)

*The plan lists every case before any file is changed.*

**A problem on the way:** I approved the plan, but it would not run. Code0 said the repo was "not checked out here", because it had not matched the GitHub repo to the folder on my laptop. I opened the `repo-ready` folder itself in VS Code and continued in a new chat.

![Code0 says the repository is not checked out](code0/task2-not-checked-out.png)

*The plan is approved, but nothing has changed yet.*

**What was wrong or missing:** Four deliberate bugs were added to a copy of the code, and the new tests caught three. The missed case was a new check that fails. I changed that test to use `passed: false`, and corrected a test name with swapped labels.

**Result:** The total went from 53 to 61 passing tests.

![All 61 tests pass](code0/task2-tests-pass.png)

*Line 45 shows the changed test. All 61 tests pass.*

## 3. Find bugs

**Problem:** The rules look for patterns in file names and README text, so unusual repos could get the wrong score.

**What Code0 did:** It read all the rule files and reported five problems. Each one had an example, the result at the time, the correct result and a suggested fix.

![Code0 lists problems in the scoring rules](code0/task3-bugs-found.png)

*The first two of the five problems.*

**What was wrong or missing:** All five examples were run, and all five bugs were real. Two of the suggested fixes would have caused new mistakes:

- One flagged `example.env`, a harmless template, as a secret file.
- One treated any repo with a `pyproject.toml` as having a test command.

I gave Code0 corrected instructions before it changed the code.

**Result:** Three bugs were fixed, with 10 new test cases.

| Example | Before | After |
|---|---|---|
| `backend.env` is committed | Not flagged | Flagged as a secret file |
| README says `go run` or `cargo run` | Not seen as a run command | Recognised |
| Screenshot named `notification-badge.png` | Ignored as a badge | Counted as a screenshot |

The other two, about Python and Ruby tests, are listed in the README as known limitations.

## 4. Build a feature

**Problem:** After a scan, there was no quick way to put the list of fixes into a GitHub issue.

**What Code0 did:** It wrote `reportToMarkdown.js` and `CopyReportButton.jsx`, and added the button to the report page.

**What was wrong or missing:** Copying worked, and so did the error message. On a phone-sized screen, the error was squeezed into a narrow column, so the layout was fixed.

**Result:** One click copies the score and the fixes as a Markdown checklist.

![The Copy as Markdown button on a report](code0/task4-copy-button.png)

*The finished button in the app.*

## What I learned

- AI can describe code correctly and still guess the reason behind it.
- Passing tests do not prove that the tests are good. Adding a bug on purpose shows what they miss.
- A correct bug report can still come with a wrong fix.
- Error messages and small screens need testing too.
