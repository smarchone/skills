---
description: >-
  Plan a build by turning research (a doc or the current conversation) into a brief, then the brief into 3-5 concrete build variants, simplest first, each shown through examples. Everything lives in .variants/<slug>/, one folder per brief, so several briefs and their variant sets can sit side by side. `/variants brief [research.md] [--name slug]` distills a research or brainstorm doc (e.g. RESEARCH.md from an intuition panel), or the research and conversation in the current session, into .variants/<slug>/BRIEF.md (pain, ideas, prior art, components, directions, constraints, axes), and flags when nobody checked whether the wheel is being reinvented. `/variants [slug]` writes .variants/<slug>/N-<name>.md (file layout, storage example, contract, pipeline, compounding loop, sample run, trade-offs) plus a comparison README. Use when the user runs /variants, or asks for "variations of how to build this", design options, alternative architectures, or a brief/prompt doc from research.
---

> **Bundled command:** Relative references to `brief-template.md`, `variant-template.md` are inlined in **## Bundled skill files** at the end of this file. Resolve those references from that section instead of reading from disk.

# Variants

The point is to get a **feel** for a design before committing to one. Variants are shown through concrete examples (real files, real data, a real run), never as abstract pros and cons.

```
research (RESEARCH.md or this session) ──/variants brief──▶ .variants/<slug>/BRIEF.md ──/variants──▶ .variants/<slug>/*.md
```

## Layout

One folder per brief, so you can try several briefs (different framings, scopes or ideas) side by side:

```
.variants/
  notes-memory/            # <slug>: one brief + its variants
    BRIEF.md
    README.md              # comparison table + likely path
    1-weekend.md
    2-with-memory.md
  notes-memory-agentic/    # a second brief on the same idea, framed differently
    BRIEF.md
    ...
```

- **Slug**: short kebab-case name of the brief's topic (`notes-memory`), or the user's `--name`. If the folder already exists for a *different* framing, pick a new slug (`notes-memory-agentic`) rather than overwriting; overwrite only when the user is refining that same brief.
- **Picking a brief** (for `/variants` and `more`): a slug or path argument wins. Else, if only one `.variants/*/BRIEF.md` exists, use it. Else use the one the current conversation is about, and if that's unclear, list the slugs (with each brief's one-line goal) and ask which.
- A root `BRIEF.md` or `variants/` from the old layout is ignored unless the user passes it as a path.

## Subcommands

| command | reads | writes |
|---|---|---|
| `/variants brief [path] [--name slug]` | research doc (`path`, else `RESEARCH.md`, else the current session) | `.variants/<slug>/BRIEF.md` |
| `/variants [slug\|path]` | a brief (see *Picking a brief*) | `.variants/<slug>/README.md` + `.variants/<slug>/N-<name>.md` |
| `/variants more [slug] <idea>` | that brief + its variants | one more `.variants/<slug>/N-<name>.md`, README row |
| `/variants list` | `.variants/*/` | one line per brief: slug, goal, variant count |

Bare `/variants` with no brief in `.variants/` but research (a doc or this session): run `brief` first, show it, then continue.

If `.signals/` exists, read `.signals/vocab.md` and use its terms everywhere.

---

## `brief`: research → .variants/<slug>/BRIEF.md

The brief is the prompt for the variants. It holds **what was decided**, not the whole conversation.

1. Find the source. Use `path` if given, else `RESEARCH.md` if it exists, else the research and conversation in the current session. If both a doc and relevant session discussion exist, use both; the later one wins on conflicts. Write the source line accordingly (`RESEARCH.md`, `session`, or `RESEARCH.md + session`).
2. Read the whole source. Fill **every** section from it; don't invent content the source doesn't hold. Extract into the sections in [brief-template.md](brief-template.md). Rules:
   - **The user's words win.** When a persona suggested X and the user said Y, keep Y. Drop suggestions the user never took up, or list them under directions as "open".
   - Things the user deferred ("later; not now") go under `directions → later`, never into ideas.
   - Hard limits (cost, legal, rate limits, "run on command") go under `constraints`. Every variant must honor them.
   - Use bullets, short lines, the user's terminology, and no prose.
3. **Validate prior art (am I reinventing the wheel?).** Fill `prior art` only from what the source actually found: existing products, repos, skills or tools, each with why it isn't enough. Don't search for it yourself. If the source never checked, write `prior art: ⚠ not checked` and keep going.
4. Write the **axes** section: the 3-6 dimensions where reasonable designs would differ (e.g. storage shape, where memory lives, unit of fetching, code vs agent, how the loop compounds). These are what the variants will vary on. This is the most important section, so derive it from tensions in the research, not from a generic list.
5. Choose the slug (see *Layout*), create `.variants/<slug>/` if missing, and write `BRIEF.md` there (or update the existing file if the user points to one, e.g. `TODO`, keeping its headings). Tell the user the slug and the axes in 2-3 lines and ask whether any are missing.
6. If prior art is `⚠ not checked` (or only lists things without saying why they fall short), end the reply with a reminder:
   > ⚠ Reinventing the wheel? Nobody checked for existing tools, repos or products that already do this. Look before `/variants`, then re-run `/variants brief`.

   `/variants` on a brief with `⚠ not checked` repeats this reminder once before writing variants.

## `/variants`: BRIEF.md → its variants

1. Pick the brief (see *Picking a brief*) and read it. Read the vocab if it exists. All output goes in the brief's own folder, `.variants/<slug>/`.
2. Choose **3-5 variants**, ordered simplest → most capable. Each one should be a coherent position on the axes, not a random mix. Good sets usually include:
   - the **weekend version** (fewest files, no state),
   - one or two that **add one capability each** (memory, replay, auto-growth),
   - one **orthogonal** take (e.g. agent/prompt-driven instead of code, or buy instead of build).
   Drop any variant that breaks a constraint.
3. Write each `.variants/<slug>/N-<name>.md` following [variant-template.md](variant-template.md). Rules:
   - Examples use **the project's real domain data** (real names, real URLs shapes, real fields from the brief), never `foo/bar`.
   - Code stays short: one interface, about 20 lines at most. Show the shape, don't build it.
   - Every variant uses the same vocabulary and the same example entity, so they can be compared line by line.
   - Make "Pick it when" one honest sentence.
4. Write `.variants/<slug>/README.md`:
   - one comparison table: a column per axis plus `effort`, a row per variant, with links,
   - a small ASCII diagram of how the variants relate (which one grows into which, which ones combine),
   - **a likely path**: your recommendation in 2-3 lines, including hybrids.
5. Reply in the terminal with the table and the recommendation only. The files hold the detail.

## `more`

`more [slug] <idea>`: pick the brief (see *Picking a brief*), write one extra variant from the user's idea in its folder using the same template, and add it to its README table and diagram.

## Don'ts

- Don't survey every possible design. 3-5 variants, each with a reason to exist.
- Don't write "it depends". Each variant takes a position; the README recommends one.
- Don't put deferred features into the simple variants.
- Don't mix briefs: a variant set lives only in its own brief's folder and is compared only within it.

---

## Bundled skill files

The files below are bundled from the skill directory. Infer any relative file or directory references above (e.g. `experience.md`, `packs/`) from these sections instead of reading from disk.

<!-- BEGIN BUNDLED FILE: brief-template.md -->
### `brief-template.md`

# .variants/&lt;slug&gt;/BRIEF.md template

```
# Brief · <project>

source: <research doc | session> · <date>

pain:
- <why this needs to exist, in the user's words>

ideas:
- <decided behaviors and concepts: what it does, how it feels>

prior art:
- <existing product / repo / tool> · <link> · <why not just use it>
  (or: ⚠ not checked)

main components:
- <the pieces and their contracts (inputs → outputs, schemas)>

directions:
- pilot / first cut: <scope, size, success test>
- next steps: <open choices the research ended on>
- later: <explicitly deferred items>

constraints:
- <hard limits every design must respect: cost, legal, rate limits, run mode, scale>

axes:
- <axis>: <option A> | <option B> | <option C>   ← where designs differ
```

Example axis lines (from a feed-surveillance project):

```
- storage: one yaml | folder per person | global event log | markdown notes
- memory: none (stateless runs) | per person | global, replayable
- fetch unit: per person | per source (1 rss call covers many people)
- logic: scripts | agent skills | hybrid (scripts fetch, agent judges)
- compounding: manual roster edits | auto-propose from events | views feed back
```
<!-- END BUNDLED FILE: brief-template.md -->

<!-- BEGIN BUNDLED FILE: variant-template.md -->
### `variant-template.md`

# .variants/&lt;slug&gt;/N-&lt;name&gt;.md template

Keep each file to a single screen of reading. Every section needs a concrete example.

````
# Variant N · <short name>

> <one or two lines: the core idea, and what makes this variant different>

<one line: how it relates to the others ("Variant 1 + memory")>

## File structure
```
<tree with a short comment per entry>
```

## Storage
<the main stored object(s) as real example data (yaml/json/md) using the project's domain>
<one line on what is NOT stored, if that matters>

## Contract
<the one interface everything plugs into (function signature, or prompt paragraph), ≤20 lines>

## Pipeline
```
<ascii flow: inputs ─▶ steps ─▶ outputs>
```

## Compounding loop
<what builds up across runs and how it feeds back; an ascii loop and/or a sample command output>

## Example run
```
$ <command>
```
<the real-looking output the user would see>

## Feel
| good | bad |
|---|---|
| … | … |

**Pick it when** <one honest sentence>.
````

README.md shape:

````
# Variants · <project>

<one line: the shared pieces all variants have>

| | <axis 1> | <axis 2> | … | effort |
|---|---|---|---|---|
| [1 · name](1-name.md) | … | … | … | weekend |

## How they relate
```
1 ──add X──▶ 2 ──add Y──▶ 3
4 ── combines with 2 ──┘
```

## A likely path
<2-3 lines of recommendation, including hybrids>
````
<!-- END BUNDLED FILE: variant-template.md -->
