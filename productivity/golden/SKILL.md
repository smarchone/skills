---
name: golden
description: >-
  Saves the current conversation as a golden session — the visible messages (no reasoning or hidden
  prompts), extracted from the session log by a script, plus metadata — with a short digest derived
  from it for human readers, and merges both into your public golden repo as one PR. Use only when the
  user asks to save the session as golden.
---

# Golden

You're mid-conversation and it's gold. Capture it in seconds as one merged PR to the golden repo.
Transcripts are cheap; the user's **why** is the asset.

## Don't ask
- **Why** it mattered: the user's words from the request, verbatim. None given → write one line in their
  voice naming the insight they'd want to find again (not the topic), pass `--why-suggested`, and show it.
- **Repo**: `$GOLDEN_REPO`. Unset → ask for the path. That's the only question.

## Capture
`scripts/golden.py` (next to this file) reads the session's JSONL log, so turns come out exactly as
written, not recalled. Supported harnesses: Claude Code (`~/.claude/projects/`) and agy, the Antigravity
CLI (`~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript_full.jsonl`). It keeps the
conversation: prompts, replies, `[asked: …]` / `[answered: …]`. It drops tool calls and their output,
reasoning, system prompts and subagents, stops
before the first `/golden` prompt, redacts home dir, emails and tokens, and writes
`convo/<YYYY-MM>/<YYYY-MM-DD>-<slug>.md` with the frontmatter below (`convo/` is created if missing, so that folder alone can be symlinked into a notes vault).
Beside it, it writes a digest skeleton at `convo-opt/<YYYY-MM>/<same>.md` for you to fill (`--no-opt` skips it).
Once written, the turns and the digest are kept on later runs (only the frontmatter follows the flags), so
your redactions and digest survive the `--pr` run.

```sh
python3 <skill-dir>/scripts/golden.py [--harness agy] --why "…" [--why-suggested] --title "<what the session found>" \
  --labels a,b --golden-turns 4,8 [--mode skill:x] [--thread slug] [--until N] [--no-opt] [--pr [--index]]
python3 <skill-dir>/scripts/golden.py --verify-opt <repo>/convo-opt/<YYYY-MM>/<id>.md
```

1. **Run without `--pr`.** Defaults to the newest session for the cwd; pass an id or `.jsonl` path otherwise. In agy, pass `--harness agy` (it sets no env var to detect). Reuse labels already in the repo.
2. **Read it before publishing.** The repo is **public**. Check the cut point, redact what the regex missed (secrets, private names, client details) as `<redacted>`, pick `golden_turns`, and tell the user what you redacted.
3. **Write the digest** from the transcript file, after redacting, never from your memory of the chat. It's
   for someone who wasn't there and has two minutes. Fill the skeleton's sections and delete any that don't apply:
   - **The insight:** 2-3 sentences, built from the why and the golden turns.
   - **How it got there:** 3-6 beats showing how the thinking moved, with dead ends collapsed into one line.
   - **Key exchanges:** the user's words as `>` blockquotes, verbatim (`…` marks a cut). Condense the
     replies in your own words, never in a blockquote.
   - **Decisions and open questions.**

   End every claim with the turns it came from: `[t4]`, `[t4–t7]`, `[t2, t9]`. Add nothing the transcript
   doesn't say. Run `--verify-opt`. It fails on a placeholder left, a cite past the last turn, or a
   blockquote that isn't verbatim in the transcript. Fix the digest, not the check.
4. **Publish** with `--pr`: it verifies the digest again, then opens a `golden/<id>` branch with only the two files, a PR with the why as body, squash-merged at once (Revert undoes it). Add `--index` to also list it in the repo's `index.json`, for sites that show only indexed sessions. Return the PR link.

No log or no script (an unsupported harness, or running as a command) → stop and say so. Never write the
turns yourself. The digest is the one thing you write, and it's always derived from the transcript.

## Frontmatter
The script fills it; you supply title, why, labels, golden turns, mode and thread.
```yaml
---
schema: 1
id: <YYYY-MM-DD>-<slug>
title: <one line: what the session found>
why: "<the user's words verbatim, or your suggestion>"
why_source: <user | suggested>
harness: <the agent's name>
harness_version: <x.y.z>
model: <model id>
session_id: <native id>
source_path: <the .jsonl it came from, with ~>
started: <ISO ts>
captured: <ISO ts>
cwd: <with ~>
mode: <skill or persona that shaped it, if any>
turns: <n>
complete: true
golden_turns: [<turns where the insight landed>]
labels: [<reuse labels already in the repo before inventing new ones>]
thread: <slug of the idea arc, if it continues an earlier session>
status: raw
---
```

The digest's frontmatter is filled by the script. `derived_from` names the transcript, and `--verify-opt`
stamps `source_sha256`, the transcript's hash, so a digest that has gone stale can be spotted:
```yaml
---
schema: 1
id: <same id>
title: <same title>
kind: digest
derived_from: convo/<YYYY-MM>/<id>.md
captured: <ISO ts>
model: <model id>
source_sha256: <sha256 of the transcript>
---
```
