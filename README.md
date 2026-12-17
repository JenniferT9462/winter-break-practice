# Winter Break: Level 2 Review and Level 3 Prep

Optional practice for CodeX students during the 3-week break between Level 2 and Level 3. Nothing here is graded. About 20 to 30 minutes a day is plenty.

## What's here

| File or folder | What it is |
| --- | --- |
| [level-3-prep/](level-3-prep/) | **Prometheus**, the break course site for students |
| [break-message.md](break-message.md) | Slack message that introduces the break plan |
| [slack-question-a-day.md](slack-question-a-day.md) | 15 Slack questions with answers, one for each weekday |

## Prometheus

Open [level-3-prep/index.html](level-3-prep/index.html) in a browser. It is plain HTML, CSS and JavaScript, so there is nothing to install or build.

### Level 2 Review

1. JavaScript warm-up
2. Objects and arrays
3. Change the page (the DOM)
4. HTML and CSS
5. APIs and saved data
6. Git and GitHub

### Level 3 Prep

1. Node 101
2. npm 101
3. React 101
4. SQL 101

There is also a page of [project ideas](level-3-prep/projects.html) and a [glossary](level-3-prep/words.html).

Lessons show one step at a time. Depending on the lesson, steps include quizzes, put-the-lines-in-order puzzles and code challenges that check the student's answer.

Progress and typed code are saved in the student's browser with `localStorage`. They do not carry over to another browser or device, and instructors can't see them.

## Break plan

| Week | Students work on | Slack questions |
| --- | --- | --- |
| 1 | Level 2 Review, or a project | Days 1 to 5: Level 2 review |
| 2 | Node and npm | Days 6 to 10: Node and npm |
| 3 | React and SQL | Days 11 to 15: React and SQL |



## Editing the site

- Each lesson is its own HTML file. All pages share `styles.css` and `app.js`.
- Each step needs the class `step`, a unique `id` and a heading. `app.js` builds the step list and the Back and Next buttons.
- If you add or remove a step, update that lesson's `data-steps` number in `index.html`. The home page uses it to decide when a lesson is finished.
- Avoid renaming a lesson's `data-lesson` value or a step's `id` once students have started. Saved progress and code depend on them.
