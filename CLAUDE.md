# Curtain

## One ticket per chat

Each chat implements exactly one GitHub issue (usually via `/implement #N`), so context stays small and controllable.

- Don't start the next ticket in the same chat, even if it's unblocked.
- Stay on the ticket in this chat until the owner says they're satisfied. After each round, show what changed and how to check it, then say plainly whether more work is needed and what. The owner's feedback goes into this same chat, not a new one. Never close a ticket on the agent's own judgment.
- When the owner is satisfied (acceptance criteria met, committed, owner's decision recorded on the issue), close it and end with a ready-to-paste prompt for the next ticket, e.g. `/implement #4`, plus one line on what it covers. Pick it from the open, unblocked tickets, highest severity first, and also list any other unblocked tickets the owner could run in parallel. When nothing is left, say so. The owner runs the next prompt in a fresh chat.
- Anything the next chat needs to know goes on the issues or in the repo (comments, docs, commits), never only in this chat.

## Backlog rules (owner, 2026-11-21)

- **No new issues while the open ones are being worked down.** The set is capped (under 10). New
  findings go as a comment on the closest open issue, or into that issue's scope; only the owner
  lifts the cap. 2026-11-22: lifted once for step 3 (umbrella #20 + #21–#27).
  2026-11-22: lifted once more for #29 (critical: never leave every screen black; no v0.3.1 tag until it's fixed).
  2026-11-22: lifted once more for #37 (high: install fails on macOS 26, codesign finds no identity; hotfix 0.4.2).
  2026-11-23: lifted once more for step 6 (umbrella #41 + #42, Curtain's page at curtain.saaquiblabs.com).
  2026-11-25: lifted once more for #46 (Disconnect for the MacBook's own screen), parked under #41
  until app work gets its own step.
  2026-12-10: lifted once more for the launch-ready page (#63–#70, all under #41, no new umbrella;
  owner wants the whole launch done in under 10 tickets).
- **Every issue sits under an umbrella** as a GitHub sub-issue, never as a loose issue. Umbrella
  today: #20 (Step 3, a menu you understand by looking) and #41 (Step 6, Curtain on the web). Closed: #1 (identity, owner signed off
  2026-11-22) and #6 (Ship 0.3.0).
- **Every issue and umbrella has a severity label**: `severity:critical` (broken or unsafe),
  `severity:high` (core feature fails, can't install or find Curtain), `severity:medium` (works but
  feels unfinished), `severity:low` (polish, can wait). Work goes highest severity first.
- **Code review only when the owner asks**, even though `/implement` says to run it. Ask first.

## Internal notes

Status handoffs (`docs/STATUS.md`), the launch film brief (`docs/launch-video.md`), deploy steps
(`docs/deploy.md`), power runs and the identity directions are kept out of this public repo, in the
private repo `saaquiblabs/curtain-notes` (cloned next to this one, at `../curtain-notes`). Read its
`docs/STATUS.md` before starting, and update it at each handoff.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for saaquiblabs/curtain (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
