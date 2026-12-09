---
name: experiment-flow
description: Use when the user adds, ports, or reworks an experiment in this repo, or types /experiment-flow. Runs the gated pipeline from clarify to live check.
---

# Experiment flow

Run these stages in order for each experiment. Never skip a stage. Follow `AGENTS.md` for layout, catalog entry, and vault logging.

## Writing rules

Write every report, spec, and task in ASD-STE100 Simplified Technical English.
- One idea per sentence. Use active voice.
- A step has 20 words at most. A description has 25 words at most.
- Use one word for one thing. Do not use idioms.

## Stages

1. **Clarify.** Read the request and the source project, if any. Ask the user every question that changes the build. Ask in one batch. If nothing is unclear, say so and go on.
2. **Prototype.** Build 2 to 4 raw HTML files in `prototypes/<slug>/v1.html`, `v2.html`, and so on. Each file has a different direction. Each file opens from disk. Give the user the full absolute path of each file.
3. **Approval (user gate).** Stop. Ask the user which variation to build, and what to change. Do not write the spec or tasks before the user approves.
4. **Spec.** Write `docs/experiments/<slug>/spec.md`. Include: goal, chosen prototype, behaviour, files, out of scope, and how to check "done".
5. **List tasks.** Write `docs/experiments/<slug>/tasks.md`. Each task has: a step, a done check, and a reasoning level (`low`, `medium`, `high`). Use `low` for copy and wiring. Use `high` for algorithms and hard bugs.
6. **Execute.** Do the tasks in order. Run each task on a model that fits its reasoning level. Mark a task `claimed` when the work is done. Never mark it `done` yourself.
7. **Validate.** Start a different agent for each `claimed` task. That agent reads the task and the code, runs the check, and opens the page. It returns `pass` or `fail` with evidence. Only a `pass` makes the task `done`. Send a `fail` back to stage 6.
8. **Deploy.** Run `node tools/check.mjs`. It must exit 0. Open a pull request. Never push to `main`. Tell the user to merge.
9. **Check live.** After the user merges, wait for the Pages run. Fetch `https://experiments.sabino.me/<slug>/` with `curl --max-filesize 1G`. Confirm the page loads and the catalog lists it. Report the result.

## Guardrails

The hook `.claude/hooks/guard.mjs` and `.claude/settings.json` enforce these rules. Do not try to get around them.
- No `ssh`, `scp`, `sudo`, `wget`, raw sockets, `eval`, or pipes into an interpreter.
- `curl` needs `--max-filesize` of 1G or less.
- No push to `main`. No force push.
- Do not read credential folders.

If a guardrail blocks a needed action, stop and ask the user.
