---
name: golden
description: >-
  Saves the current conversation to your public golden repo as one merged PR: the visible turns,
  extracted from the session log, plus a distilled version of the same conversation for human readers. Use only when the user asks
  to save the session as golden.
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
Beside it, it writes a skeleton at `convo-opt/<YYYY-MM>/<same>.md` for the distilled conversation (`--no-opt` skips it).
Once written, both files' turns are kept on later runs (only the transcript's frontmatter follows the flags), so
your redactions and distilled turns survive the `--pr` run.

```sh
python3 <skill-dir>/scripts/golden.py [--harness agy] --why "…" [--why-suggested] --title "<what the session found>" \
  --labels a,b --golden-turns 4,8 [--mode skill:x] [--thread slug] [--until N] [--no-opt] [--pr [--no-index]]
python3 <skill-dir>/scripts/golden.py --verify-opt <repo>/convo-opt/<YYYY-MM>/<id>.md
```

1. **Run without `--pr`.** Defaults to the newest session for the cwd; pass an id or `.jsonl` path otherwise. In agy, pass `--harness agy` (it sets no env var to detect). Reuse labels already in the repo.
2. **Read it before publishing.** The repo is **public**. Check the cut point, redact what the regex missed (secrets, private names, client details) as `<redacted>`, pick `golden_turns`, and tell the user what you redacted.
3. **Distill the conversation** from the transcript file, after redacting, never from your memory of the chat.
   It's still a conversation, in the same `### N · **user:**` format, but written for someone who wasn't there:
   - **Fewer, tighter turns.** Merge prompts that chase one thread and drop the ones that went nowhere. Aim for
     about a third of the words.
   - **The user's words stay theirs:** verbatim, cut with `…`, with one paragraph per merged prompt. Never rephrase them.
   - **Replies are rewritten for a reader:** lead with the answer, and cut hedging, repetition and process talk.
     Keep only the tables or code that carry the point. Add nothing the transcript doesn't say.
   - **Voices stay separate.** If a reply speaks as several roles (`**CEO:**`, `**PM:**`), keep each one at the
     start of its own paragraph with the same label, so the site shows its role chip. Drop a voice rather than
     blending it into another.
   - **End every turn with its source turns:** `[t4]`, `[t4–t7]`, `[t2, t9]`.
   - **Then the conversation as questions,** below the last turn, after the `<!-- golden:questions -->` marker
     (a renderer splits on it to show the section on its own; viewers hide the comment). Under a `## Think on it`
     heading, first at most two sentences (50 words) of context in plain words: what was discussed. Then at most 8
     lines of `- <question>? [tN]`, with no answers. Read alone, the questions must tell a reader who wasn't there,
     and who has ADHD, what the conversation found:
     - **Each question carries a finding.** Put the key fact or turn inside it: "Why does Airbnb, with the fewest
       buyers per room, have the strictest booking rules?", not "What does a wrong hold cost?"
     - **Each stands alone.** Name the thing. No "it" or "this" pointing back, no jargon the context didn't explain.
     - **Short and concrete:** one idea, at most 20 words, with a number or a named example over an abstraction.
     - **They flow causally,** each following from what the one before raised. Skip tangents unless one held a
       real insight.

   Run `--verify-opt`. It fails on a placeholder left, a turn without a cite, a cite past the last turn, user
   words that aren't verbatim in the turns they cite, a role label the transcript never used, a blockquote
   that isn't verbatim, or a questions section that is missing, has no context, has more than 8 questions, a question over 20 words, or is malformed. Fix the distilled file, not the check.
4. **Publish** with `--pr`: it verifies the distilled file again, then opens a `golden/<id>` branch with only the two files, a PR with the why as body, squash-merged at once (Revert undoes it). It also lists the session in the repo's `index.json` (the site shows only listed sessions), unless the user asks to keep it off the index or unlisted, or labels it `private`: then pass `--no-index` (a `private` label implies it). Return the PR link and the blog link the script prints (`blog …`).

No log or no script (an unsupported harness, or running as a command) → stop and say so. Never write the
turns yourself. The distilled version is the one thing you write, and it's always derived from the transcript.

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

The distilled file's frontmatter is filled by the script. `derived_from` names the transcript, and `--verify-opt`
stamps `source_sha256`, the transcript's hash, so a distilled file that has gone stale can be spotted:
```yaml
---
schema: 1
id: <same id>
title: <same title>
kind: distilled
derived_from: convo/<YYYY-MM>/<id>.md
captured: <ISO ts>
model: <model id>
source_sha256: <sha256 of the transcript>
---
```
