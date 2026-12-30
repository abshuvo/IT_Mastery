# IT_Mastery

## Run locally

Serve the repository root with all JS, CSS, manifest and icon files together. Run
`python3 -m http.server 8000 --bind 127.0.0.1` from this directory
and open the root page on port 8000. No build is required.

## 60-day technical plan

Select আজকের পড়া on the dashboard to open the first unfinished day. Mark
দিনের কাজ শেষ after completing the tasks. The day counter is separate from
question ratings and stays in this browser's local storage. Select সব ৬০ দিন
to revisit any lesson. Missing a date does not skip a lesson.

The 42 teaching days each include 15 minutes of recall, 50 minutes on four
P1 notes, 25 minutes for a topic quiz and checking mistakes, and 30 minutes
for written practice. Seven weekly reviews and 11 final revision days use
their own two-hour splits. P1 stays the same across roles. The role selector
changes supplementary P2 recommendations and the regular mock preset.

Edit `study-plan.js` in study order. Use article IDs without the qb prefix
and refer to earlier teaching days by number for review quizzes. Run
`node --test` to check the links, quizzes, question bank and stories.

## Study tools

- Use Ctrl+K or Cmd+K to search topic and question titles.
- Use Save or + নোট on a question to bookmark it or write a note.
  Saving an empty note removes it.
- The dashboard and topic counters show questions marked Mastered.
  Select a status to review matching questions.
- Open Study mode (Mode on mobile) for filters, recall, font size and focus.
- Bookmarks, notes, ratings and the last reading location stay in local
  browser storage for this site. Clearing site data removes them.

## গল্পে শিখি

Open the Bengali story from the dashboard or any of the 19 question banks.
The dashboard remembers the last episode on this browser. Each scene links
to a study topic or question. Use “গল্পে ফিরুন” at that destination to
return to the scene. Part 4 includes a short career-focused epilogue.

Edit `stories.js` in bank order. Each scene's `target` must match an existing
topic heading or question ID in `index.html`.

Run `node --test tests/stories.test.cjs` to check bank and topic coverage
and catch broken scene links.

## Daily practice

- Open আজকের অনুশীলন on the question bank dashboard. Use পরিকল্পনা to
  set a deadline or a 15/30/60/90-day budget. The estimate divides the
  remaining two-hour lessons across the available days. Saving a duration
  starts that duration today. Mark lessons complete in the existing plan.
- Choose কার্ড on a question or start a set in রিভিশন লাইব্রেরি.
  Rate recall after revealing the answer. Again repeats in ten minutes,
  Hard tomorrow, Good starts at three days and Easy at seven days.
  Timed writing drafts are temporary. The viva mode is self-assessed.
- The revision library uses existing question titles, tags, formulas and
  summary lines. Year counts are counts of tagged notes, including similar
  questions. Official papers and official syllabus coverage are unverified.
- ফলাফল uses the latest response per MCQ. A topic with at least three
  attempted questions and accuracy below 70% gets targeted practice.
  History keeps 50 submitted mocks and quizzes. Per-question time estimates
  use the centre of the visible exam panel. The streak counts days with an
  MCQ response, card rating or completed lesson.
- Use ব্যাকআপ to download JSON before changing devices, clearing site data
  or importing another backup. Imports replace this app's saved data on the
  current origin after confirmation. Notes are plain text in the file.

## Maintenance and offline use

`mcq-data.js` contains the modules and metadata. Keep question order stable
because saved answers use module ID and index. `exam.js` runs quizzes,
`progress.js` handles storage and scheduling, and `practice.js` and
`practice.css` implement the dashboard and study dialogs. Run `node --test`
after changes.

Load the root page online over HTTPS or loopback first and let the service
worker finish installing. Reopen the same URL offline. Remote fonts may
fall back to system fonts. Use the browser's install option where supported.
Update the asset list and cache version in `sw.js` when changing the app shell.

## Exam references and role checklists

In রিভিশন লাইব্রেরি, choose সালযুক্ত প্রশ্ন and filter by year, role and
organisation or examiner. The index combines existing year tags with the
15 editorial entries in the Part 4 table. Each reference keeps its own
year and role together. A missing organisation stays unspecified.
These counts describe tagged study questions, not confirmed exam frequency.

Choose পদ অনুযায়ী P1 ও P2 to switch the target role and see its revision
checklist where available. The six checklists share state with Part 4.
ANE has priority notes and mock practice only. Role priorities are study
recommendations. For new references keep the Part 4 table and
`exam-index.js` aligned and run the tests.
