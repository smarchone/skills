---
name: report-360
description: >-
  A 360° report on one company, SaaS, or product, built for a reader with little attention to spare: the problem it
  solves, how it evolved, its current mental model, where it sits in the ecosystem, and a few non-trivial use cases.
  Use when the user runs /report-360 or wants to learn or understand what a company or product is and how it fits.
user-invocable: true
argument-hint: "<company or product> [angle, e.g. 'as a buyer', 'as an engineer'] [output path]"
---

# Report 360

The reader wants to *get* a company: what it's for, how it got here, how to think about it now, and where it sits.
Their attention is the budget. Spend it on what changes how they think; nothing else.

## Research
- Search the web for current facts (positioning, products, pricing model, recent moves). Training data goes stale;
  companies pivot. Prefer the company's own docs and pages, then credible analysis.
- Put the date of your research at the top. Mark anything you inferred rather than read with **⚑**.
- If the name is ambiguous (two companies, or a company vs. its product), ask once.

## The report

Each section stands alone and is skimmable. The first screen alone should leave a correct picture.

````markdown
# <Company>: <what it is, in ≤8 words>
*<date> · <angle if given>*

> **In one breath:** <who it's for> has <pain>. <Company> <does what>, so they <get what>.

## The problem
**Before:** <a concrete person doing the painful thing, in one line>
**After:** <same person, with the product, in one line>
Why it was hard to solve before: <one line>

## How it got here
<3–5 lines, oldest first: `<year> — <move>: <why it mattered>`. Only turning points: pivots, key launches,
acquisitions, model changes. Skip funding rounds unless they changed the shape.>

## The mental model now
<3–5 core constructs, in the company's own words, built up in order: each one adds what the previous couldn't.>
1. **<Atom>** — <what it is> → <what it gives you>
2. **+ <Next>** — …

```
<small ASCII sketch of how the constructs connect>
```
**The loop:** `<a → b → c → back to a>` (the flywheel or core usage loop)

## In the ecosystem
```
<ASCII map: upstream it depends on · the company · downstream it feeds · alternatives beside it>
```
- **Wins when:** <conditions>
- **Loses when:** <conditions, and to whom>
- **The bet:** <the one thing that must stay true for it to keep winning>

## Non-trivial use cases
<3, not the homepage ones. Each: **<name>** — <who, doing what>. *Why it's non-obvious:* <one line>.>

## Go deeper
<3–4 one-line threads the reader could pull next, as questions.>
````

## Taste
- **One idea per line.** Bold the word that carries it. No paragraph over 2 lines.
- **Concrete over abstract.** A named customer, a number, a real workflow beats an adjective.
- **No marketing voice.** Restate their claims as plain mechanics; if a claim can't be made plain, drop it.
- **About 2 minutes to read.** If it runs longer, cut the weakest bullets, not the sections.

## Output
Write the report to the given path, else `./<company-slug>-360.md`. In chat, print only the title, the one-breath
line, and the file path.
