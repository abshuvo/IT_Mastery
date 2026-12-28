# IT_Mastery

## Run locally

Keep `index.html`, `reader.css`, `stories.js` and `reader.js` together. Run
`python3 -m http.server 8000 --bind 127.0.0.1` from this directory
and open the root page on port 8000. No build is required.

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
