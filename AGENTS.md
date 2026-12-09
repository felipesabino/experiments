# Experiments

A catalog of small static web experiments, published at https://experiments.sabino.me (in the spirit of neil.fun). Felipe adds new experiments over time; some are ports of older projects in `~/projects`.

## Layout

| Path | What |
|---|---|
| `site/` | **Everything published.** Only this folder goes live. |
| `site/index.html` | The catalog page. Reads `site/experiments.js`. |
| `site/experiments.js` | The catalog: one entry per experiment. |
| `site/<slug>/` | One experiment: `index.html` + assets + optional thumbnail. |
| `tools/check.mjs` | Validates catalog vs folders. CI runs it before deploy. |
| `tools/template/index.html` | Starting page for a new hand-written experiment. |
| `.github/workflows/pages.yml` | Deploys `site/` to GitHub Pages on every push to `main`. |

Nothing outside `site/` is served, so notes, sources and these instructions stay private to the repo.

## Adding or porting an experiment

1. Pick a kebab-case slug. Create `site/<slug>/index.html` (copy `tools/template/index.html` for a hand-written one).
2. **Static output only.** No server, no API keys, no build step in CI.
   - Bundler projects (Vite, React, etc.): build in the source project with a relative base (Vite `base: './'`), then copy the build output into `site/<slug>/`. Keep the source in its own repo; note its path in the catalog entry's commit message.
   - Single-file or vanilla projects: copy them in as they are.
3. **Relative links only** (`./img.png`, `../`), never root-absolute (`/img.png`). The site must also work at `https://felipesabino.github.io/experiments/` and opened from disk.
4. Add a `← all experiments` link to `../` somewhere unobtrusive (the template has one).
5. Thumbnail (recommended): `site/<slug>/thumb.webp` (or `.png`/`.jpg`), 16:10, about 800×500, under 150 KB. Without one, the catalog shows a coloured tile with the title.
6. Add an entry to the top of `site/experiments.js`:
   ```js
   { slug: "wave-collapse", title: "Wave Collapse", blurb: "One line, what it does.", date: "2026-12-09", tags: ["procedural"], thumb: "thumb.webp" },
   ```
7. Run `node tools/check.mjs` (must exit 0) and preview with `python3 -m http.server -d site 8000`.
8. Log it in the vault (see below): one line in `LOG.md`, e.g. `- Added the <title> experiment`.

Keep each experiment self-contained in its folder: no shared JS/CSS between experiments, so one can be changed or removed without breaking others. Watch size: GitHub Pages caps a site at 1 GB and files at 100 MB; keep large media out or compress it.

## Hosting

GitHub Pages via Actions (Settings → Pages → Source: GitHub Actions). The custom domain `experiments.sabino.me` is set in the repository's Pages settings (not a `CNAME` file, which Actions deployments ignore), with a DNS `CNAME` record `experiments` → `felipesabino.github.io`.

## Project tracking (Obsidian vault)

This project is tracked in an Obsidian vault. Its notes live in **`/Users/felipesabino/projects/vault/vault/Projects/experiments/`**, which is the vault folder for "Experiments". The vault root is `/Users/felipesabino/projects/vault/vault`; wikilink paths are relative to it.

### Scope (hard rules)
- Read and write **only** inside `/Users/felipesabino/projects/vault/vault/Projects/experiments/`. Never create, edit, move or delete anything elsewhere in the vault. That includes other projects, `Daily/`, `Home.md`, `Inbox.md`, `Admin/`, `_system/` and `.obsidian/`.
- Never delete or rename vault files. If something is obsolete, say so, or mark it with a `> [!warning] Obsolete` callout.
- Don't change the `status` or `priority` properties unless asked.
- Code-level tasks stay in this repo. The vault tracks macro status, feature progress, decisions, manual tasks and ideas.

### Files
| File | Purpose | How to update |
|---|---|---|
| `STATUS.md` | Hub: properties + Now / Next / Blocked / Tasks / Decisions / Notes | Edit in place, keep it short and current |
| `LOG.md` | Work log, newest first | Add bullets under today's `## YYYY-MM-DD` heading (create it at the top if missing) |
| `IDEAS.md` | Brainstorm for this project | Append bullets |
| `notes/` | Long-form notes: research, design, specs, findings | One topic per kebab-case file |

### Session routine
1. **Start:** read `STATUS.md` and the latest 2–3 entries of `LOG.md` before planning. Also process answered decisions (see "Decisions"). Then log Felipe's completion notes: for each task in `STATUS.md` ticked with a ✅ date on or after the newest `LOG.md` heading that has nested bullets Felipe wrote, add `- <task, under 12 words> — done` under that ✅ date's `## YYYY-MM-DD` heading (create it if missing, newest first) with his bullets as nested bullets. Skip any already in `LOG.md`.
2. **End, or after a meaningful milestone:**
   - `LOG.md`: add one-line, past-tense outcome bullets under today's heading. Put detail in nested bullets.
   - `STATUS.md` properties: set `updated` to today and rewrite `next_action` as one concrete next step. Update `features`: one entry per feature or epic (`name`, `state: todo|wip|done`, `done`, `total`, `spec`). Count `done`/`total` from the checkboxes in the repo's issue/spec Markdown.
   - `STATUS.md` body: refresh Now / Next / Blocked. Add decisions as `- YYYY-MM-DD — decision — why`.
   - Things only Felipe can do (pay, sign, register, cancel, buy, reply) go under `## Tasks` as Tasks-plugin lines, under the `### <feature>` heading they belong to, with a due date when there is a deadline. Choices for Felipe follow "Decisions (`#decide`)" below.
   - Ideas not being acted on now go in `IDEAS.md`.

### Obsidian conventions
- **Properties:** keep existing frontmatter keys and types. Dates are unquoted `YYYY-MM-DD`; lists are YAML lists. Add no new keys to `STATUS.md` except inside `features`.
- **Wikilinks, not Markdown links,** for vault content, always with a vault-relative path and an alias: `[[Projects/experiments/notes/caching-strategy|caching strategy]]`. Heading links: `[[Projects/experiments/STATUS#Decisions|decisions]]`. Embeds: `![[Projects/experiments/notes/architecture#Overview]]`. Bare `[[STATUS]]` is ambiguous because every project has one.
- **New notes** go in `notes/` with this frontmatter: `type: note`, `project: "[[Projects/experiments/STATUS|Experiments]]"`, `created: YYYY-MM-DD`, `tags: []`, `aliases: []`. End each note with a `## See also` list of related wikilinks. Link every new note from `STATUS.md` or a `LOG.md` entry so nothing is orphaned. Search `notes/` first and extend an existing note instead of duplicating it.
- **Repo references:** use inline code paths (`docs/issues/checkout.md`) or GitHub URLs. Never copy repo task lists into the vault; link and summarise them.
- **Docs live in the repo.** Any doc an agent working in this repo might need (spec, product description, plans, research, marketing) stays in the repo, because cloud sessions and clones can't read the vault. Never move or copy repo docs into `notes/`; link them. `notes/` is only for things that have no home in the repo (Felipe's decisions, admin, money, cross-project context).
- **Tags:** sparingly and lowercase: `#decide` (a decision for Felipe), `#decide/queued` (over the decision cap), `#decision`, `#claude/decided` (a two-way call you made alone, at the end of a `## Decisions` line), `#blocked`, `#research`, `#idea`. Don't tag with the project name; the folder already identifies it. Never use emojis as markers for meaning or actions; use a tag instead. The only emojis in task lines are the Tasks plugin's own fields (📅 ⏳ 🛫 🔁 ➕ ✅ ⛔ 🆔 ⏰ and the 🔺⏫🔼🔽 priorities).
- **Callouts** for things that must stand out: `> [!warning] Blocked`, `> [!question] Open question`, `> [!tip]`, `> [!summary]`. Use `%% … %%` for non-rendered comments. Mermaid diagrams are welcome.
- Never edit the fenced `dataview` or `tasks` query blocks.

### Task syntax (Obsidian Tasks + Reminder plugins)
- Order: description, tags, optional ⏰ reminder, 📅 due, then other fields. Example: `- [ ] Renew domain for Experiments #admin ⏰ 2026-11-01 09:00 📅 2026-11-03 ⏫`
- 📅 due · ⏳ scheduled · 🛫 start · 🔁 recurrence (`every month on the 5th`) · priority 🔺 ⏫ 🔼 🔽 · ✅ done date.
- ⏰ triggers a macOS notification and must sit directly before 📅. Without it, the reminder fires at 09:00 on the due date.
- To complete a task, change it to `- [x]` and append `✅ YYYY-MM-DD`. **Never complete 🔁 recurring tasks.**
- Never write a `- [ ]` line as an example or placeholder, even in comments: the Reminder plugin would fire on it.

### Threads (`#thread`)
Full rules: `Projects/vault/notes/threads.md` in the vault.
- In `STATUS.md` `## Tasks`, the open steps of one topic (research, decisions, things only Felipe can do) nest one tab under a parent task: `<topic, at most ~12 words> #thread ➕ YYYY-MM-DD`, under the `###` feature heading.
- Every `#decide` line and every `#claude…` task goes inside a thread: the one whose topic it serves, or a new one. Decisions and follow-ups that come out of a step go right below it, in the same thread.
- Step titles stay under ~15 words. A longer request goes into its result note as a `> [!quote] Your request` callout right after the summary; before a result exists, keep it as a nested `Brief:` bullet.
- Never tick a parent: Felipe closes threads. Finished topics stay as flat history, and 🔁 recurring tasks stay outside threads.

### Decisions (`#decide`)
Full rules: `Projects/vault/notes/decision-framework.md` in the vault.
- **Ask or decide:** ask Felipe only for choices that spend money, touch legal/tax/admin, are public (brand, name, price, published copy), are hard to undo, change the scope of the ask, or come down to taste. Decide the rest yourself and log it in `## Decisions`. In doubt: do the work with your recommendation and add a `#decide` line asking to confirm.
- **Format:** a task line in `STATUS.md` `## Tasks`, under the `### <feature>` heading it belongs to (the `features` name, or a topic): `Decide: <question> (rec: <recommendation> | no rec) [[Projects/experiments/notes/<note>|context]] #decide ➕ YYYY-MM-DD`. Add 🔺 only if it blocks other work, 📅 only for a real deadline. The note has a `> [!question] Needs Felipe` brief: where this fits (feature, what it unblocks, other open decisions there), options with trade-offs, recommendation, what slips if it waits.
- **Cap:** at most 3 visible `#decide` lines in `STATUS.md` for a P1 project, 1 for P2–P3, 0 for P4–P5 or paused/idea (⛔ and 🛫 lines don't count). At the cap: decide two-way (easy to undo) choices yourself and log them, merge related questions into one line, and add the rest as `#decide/queued` (same format, brief still written). A 🔺 or 📅 decision may take a slot by moving the newest non-🔺 line to `#decide/queued`. Never promote queued lines yourself: the vault's morning run does. Details: `Projects/vault/notes/focus-view-and-decision-cap.md`.
- If `STATUS.md` has no `## 🧭 Decide here` section, copy it from the vault's `_system/project-template/STATUS.md` (right after the summary callout).
- **Answers:** tick = rec accepted; nested bullet + tick = other answer (`→` optional); `[-]` = dropped; `🛫 date` = snoozed; `#claude/research` (on the line or a nested bullet) = Felipe wants research first, not decided; nested `#claude/followup` bullet = decided, plus follow-up work for the vault's Claude queue.
- **At session start,** for each ticked or cancelled line still tagged exactly `#decide`: add `- YYYY-MM-DD — <decision> — <why, or "Felipe's call">` (or `— dropped`) to `## Decisions`, change the tag to `#decide/logged`, then act on it. Skip lines with `#claude/research`. A tick on a `(no rec)` line without an answer bullet: ask Felipe.
- Never tick, snooze or drop a `#decide` line yourself.

### Claude queue (`#claude` tasks)
Felipe tags a vault task with `#claude` to hand it to Claude. A scheduled vault run gives each open `#claude` task to a subagent, which writes a result note in `notes/` and links it from the task.
- **Tags:** `#claude` (queued) → `#claude/wip` (being worked on) → `#claude/done` (result ready for Felipe's review) or `#claude/blocked` (needs Felipe; reason in the result note). Felipe ticks the checkbox after reviewing. Never complete a `#claude` task yourself.
- **Session start:** besides `STATUS.md` and `LOG.md`, read the result notes linked from `#claude/done` and `#claude/blocked` tasks in `STATUS.md`. They are work already done for this project: build on them, don't redo them.
- **Picking one up in a session:** if Felipe asks you to work on a `#claude` task, set it to `#claude/wip` while you work, then to `#claude/done` with a link to the result (`[[Projects/<slug>/notes/<note>|result]]` right after the description, before the tags). Code changes for it happen in this repo as usual; the result note summarises them.
- **Suggesting one:** when you add a task under `## Tasks` that Claude could do alone (research, a draft, a comparison, a summary), add `#claude` only if Felipe asked for it; otherwise mention in your reply that it could be queued.
- Leave `#claude/wip` tasks alone unless Felipe asks: another run may be working on them.
- `#claude/followup` in a bullet nested under any ticked task (not only decisions) is work for the vault's Claude queue. Don't pick it up yourself unless Felipe asks.
