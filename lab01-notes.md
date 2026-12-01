# Lab 01 Notes – From Prompt to Running App

## Pre-flight Check
| Tool | Command | Observed Output | Status |
|------|---------|-----------------|--------|
| Git | `git --version` | `git version 2.49.0.windows.1` | OK |
| Node.js | `node -v` | `v24.12.0` | OK |
| npm | `npm -v` | `11.6.2` | OK |
| Claude Code | `claude --version` | `claude: not found` | Not installed on PATH (completed lab via AI coding agent) |

---

## Part A – Vague Prompt (`team-board-vague`)

- **Prompt used:** `make me a team task board app`
- **Technologies chosen (unrequested):** Vanilla HTML, CSS, JavaScript + custom Node.js `http` static server (`server.js`). No React, Vite, TypeScript, or `localStorage`.
- **Files created:** 6 files (`README.md`, `package.json`, `server.js`, `public/index.html`, `public/styles.css`, `public/app.js`).
- **Run command:**
  ```bash
  cd team-board-vague
  npm start
  # http://localhost:3001 (verified HTTP 200)
  ```
- **What works:**
  - Serves the web page cleanly on `http://localhost:3001`.
  - Allows adding tasks, moving tasks left/right between columns, deleting tasks, and filtering by search text.
- **What doesn't / unexpected choices:**
  - Created 4 columns (`Backlog`, `In Progress`, `Review`, `Done`) instead of 3 (`To do`, `Doing`, `Done`).
  - Added unrequested features: `priority` dropdown (`Low`/`Medium`/`High`) and top search bar.
  - Allows submitting an empty/blank title (no validation).
  - No 80-character title limit and no `createdAt` date on tasks.
  - Uses an in-memory JS array only — all added tasks disappear on page reload.

---

## Part B – Structured Prompt (`team-board-structured`)

### Improved Prompt (5 Rules: Goal · Context · Constraints · Examples · Steps)
```text
Goal: Build a "Team Board" single-page web app to track a small team's tasks across To do, Doing, and Done.

Context: This is a learning exercise for 4–5 students collaborating on a course project. No login or backend is needed yet.

Constraints:
- Stack: React + Vite + TypeScript, no backend. Persist tasks in localStorage.
- Columns: exactly three columns — "To do", "Doing", and "Done".
- Task fields: title (required, trimmed, max 80 characters), assignee (optional), createdAt (ISO date string shown cleanly on the card), and status ("todo" | "doing" | "done").
- Architecture: keep source code inside src/ to at most 5 files. No external UI component libraries; use plain CSS only.
- UX/Validation: show character count (N/80), block empty/whitespace-only titles and titles > 80 characters with clear inline error messages, and handle corrupted localStorage gracefully.

Example of a task:
{ "id": "...", "title": "Write PRD draft", "assignee": "Lan", "status": "todo", "createdAt": "2026-12-01T00:00:00.000Z" }

Steps:
1. Plan the 5 source files and their responsibilities before writing code.
2. Implement the project and verify TypeScript type-checking + production build.
3. Provide the exact commands to run and preview the app.
4. List and test 3 edge cases (empty title, 81-char title, page reload / corrupted storage).
```

### Plan (5 Source Files in `src/`)
1. `src/types.ts` — `Task`, `TaskStatus`, `MAX_TITLE_LENGTH` (80), and `COLUMNS` (`To do`, `Doing`, `Done`).
2. `src/storage.ts` — `loadTasks()`, `saveTasks()`, and `validateTitle()` with safe JSON parsing and validation.
3. `src/App.tsx` — Board UI, task creation form with live character counter (`N/80`) and inline validation, column rendering, move (`←`/`→`) and delete actions.
4. `src/App.css` — Plain CSS responsive 3-column grid and accessible card/form styling.
5. `src/main.tsx` — React 19 `createRoot` mount.

### Exact Commands to Run
```bash
cd team-board-structured
npm install
npm run dev      # development server (Vite)
npm run build    # tsc --noEmit && vite build
npm run preview  # preview production build (verified HTTP 200 on port 4173)
```

### Edge Cases Handled & Verified
1. **Empty / whitespace-only title:** `validateTitle("   ")` returns `{ valid: false, error: "Title is required." }` and blocks submission.
2. **81-character title:** `validateTitle("a".repeat(81))` returns `{ valid: false, error: "Title must be 80 characters or fewer (currently 81)." }` (while 80 characters returns `valid: true`), and the UI displays `81/80` in red.
3. **Page reload & corrupted `localStorage`:** Tasks persist in `localStorage` under `team_board_tasks_v1` across reloads (`saveTasks` + `loadTasks`); invalid JSON like `"{broken-json"` safely falls back to `[]` without crashing.

- **Git commit:** `9a392b5` — `"Team board – structured prompt version"`

---

## Part C – Comparison & Hallucination / Wrong Assumption Check

### Comparison Table
| Question | Vague prompt (`team-board-vague`) | Structured prompt (`team-board-structured`) |
|----------|-----------------------------------|-------------------------------------------|
| **Stack chosen** | Vanilla HTML/CSS/JS + Node.js `http` server | React (`19.3.1`) + Vite (`6.4.6`) + TypeScript (`^5.7.2`) + `localStorage` + plain CSS |
| **Files created** | 6 total files (`package.json`, `server.js`, `README.md`, 3 files in `public/`) | 5 source files in `src/` (11 tracked files total including configs & `package-lock.json`) |
| **Requirements met (out of 5)** | **1 / 5** (plain CSS only; missed React+Vite+TS+localStorage, 3 exact columns, title ≤ 80 chars + createdAt, and reload persistence) | **5 / 5** (all stack, column, task field, file-count, and persistence constraints met) |
| **Bugs / gaps found** | Accepts blank titles; no 80-char limit; missing `createdAt`; tasks lost on page refresh; wrong column names | None found in `tsc --noEmit`, `vite build`, or edge-case checks |
| **Fixes you had to ask for** | Would require rewriting stack, removing extra features, changing columns, adding validation + `localStorage` | None needed after providing upfront constraints and examples |

### React Version & Deprecated API Audit
- **Declared in `team-board-structured/package.json`:** `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`.
- **Actual installed version (`node_modules/react/package.json`):** **`19.3.1`**.
- **APIs used in `src/main.tsx` and `src/App.tsx`:** `StrictMode`, `createRoot` (`react-dom/client`), `useState`, `useEffect`, and `FormEvent` (`react`).
- **Deprecated/removed React APIs check:** Legacy React APIs removed or deprecated in React 19 (such as `ReactDOM.render`, `ReactDOM.hydrate`, `propTypes`, `defaultProps` on function components, and string `ref`s) are **not** used in this project.

### Documented Wrong Assumption / Hallucination Risk (with Evidence)
1. **Unverified version assumption (LLM prior vs. actual project files):** Without reading `package.json` and `node_modules/react/package.json`, an LLM frequently assumes a project uses **React 18** (e.g., `18.2.0` or `18.3.x`) because React 18 dominates older training data. Checking the actual files proves the installed version is **`19.3.1`** (`package.json` -> `"react": "^19.0.0"`, `node_modules/react/package.json` -> `"version": "19.3.1"`).
2. **Wrong product assumptions from vague prompt (`team-board-vague`):** Given only `"make me a team task board app"`, the implementation assumed 4 columns (`Backlog`, `In Progress`, `Review`, `Done`), a `Priority` field, a search box, and volatile in-memory state — directly contradicting the actual 3-column persistent board requirements.

---

## Part D – Team Kick-off: M0 (Action Items for Your Team)
To complete M0 before Session 2:
1. Form a team of **4–5 students** and choose a team name.
2. Pick a problem to solve (from the course *Project Brief* in `Syllabus/Course4_Syllabus_v2.xlsx`).
3. Assign starting roles: Product/Spec owner, Tech lead, QA/Test lead, Security & DevOps lead, Reviewer.
4. Tech lead creates **1 GitHub repository**, invites all team members + instructor as collaborators, and enables branch protection on `main` (require pull request before merging).
5. Copy `Templates/Problem_Statement_template.md` to `docs/problem-statement.md` in the team repo, fill in a specific user and real pain point, and push via PR.

---

## Exit Ticket (Draft Reference for LMS)
1. **One thing the agent did that you did not ask for (vague prompt):** Chose a Vanilla JS + Node.js HTTP server stack, created 4 columns (`Backlog / In Progress / Review / Done`), and added Priority + Search fields while omitting persistence (`localStorage`).
2. **Which of the 5 prompt rules made the biggest difference today:** **Constraints** (specifying React + Vite + TypeScript, `localStorage`, exact 3 columns, `≤ 80` char title, and `≤ 5` source files eliminated ambiguity and prevented unrequested bloat).

