---
name: abst
description: >-
  Cuts a product, framework, system, or concept down to the few core primitives that explain it, how they compose,
  what they can't do, and a few non-trivial usage patterns. Use when the user runs /abst or wants the core
  abstractions or mental model of something without the docs, noise, or sales pitch.
user-invocable: true
disable-model-invocation: true
argument-hint: "<product, framework, system, or concept>"
---

# Abst

Give a **curious senior engineer** the smallest set of ideas that explains the subject, so they can work out for
themselves what it can and can't do. This is a mental model, not documentation: no feature tour, setup, history,
pricing, or competitors.

**Attention is the budget.** The research is deep; the answer is a glance. The reader should get it in 5 seconds.

## Find the primitives
1. **Research first.** Read the API or schema reference, the spec, the limits page, and design docs. The nouns in an
   API are usually closer to the real abstractions than the nouns on a homepage. Use marketing pages only to learn
   which terms need translating. For a concept, read the original paper or essay.
   Ambiguous name → ask once. Name covers several things → model the core one and say which.
2. **Delete.** If a candidate can be explained using the others, it's a composition, not a primitive.
3. **Cover.** Privately take about 10 real features or use cases and express each one in the primitives. If one
   doesn't fit, a primitive is missing or wrong. Fix the set and try again.

## Output
Answer in chat with only this, no intro or closing commentary. Write a file only if asked.

````markdown
# <Subject>
**<The one idea everything else follows from, in ≤10 words.>**

```
<one sketch of how the pieces connect, ≤5 lines>
```

**Pieces**
<3–5 primitives, in dependency order>
- **<Name>**: <what it is, in ≤10 words>

**Combine**
<2–3 compositions>
- <piece + piece> = <what you get>

**Can't**
<2–4 limits that follow from the pieces>
- <a few words>

**Patterns**
<2–3 non-trivial uses>
- <step → step → step>, or <move> = <what it gives you>

*⚑ inferred*
````

Example:

````markdown
# Linear for Agents
**Agents do the work. Humans stay responsible.**

```
Human ──delegates issue──► Session ──wakes──► Agent
                              ▲                 │
                              └── Activity log ─┘
```

**Pieces**
- **App user**: the agent's identity
- **Delegate**: its slot on an issue, next to the human assignee
- **Session**: one run
- **Activity**: the log of that run

**Combine**
- Question + reply = human in the loop
- Trigger + Linear Agent = Automation

**Can't**
- Own an issue
- Share the delegate slot
- Be force-stopped, if it's an outside agent ⚑

**Patterns**
- Alert → investigate → file issue → delegate
- Agent opens the session and asks a human to decide ⚑
- Reread the log = memory

*⚑ inferred*
````

## Taste
- **About 100 words, one line per bullet.** Too long → drop the weakest bullet before squeezing the others.
- **Fragments, not explanations.** Save the why, API names, numbers, and sources for when the reader asks.
- **Short, but clear on its own.** Someone new to the subject should understand every line. If a cut makes a line
  cryptic, put the word back.
- **Use the subject's own names** for the pieces, so the reader can go on to its docs.
- **Still true.** Mark what you inferred rather than read with **⚑**, and drop the footer if nothing is. Tag a limit
  *(not yet)* if it's unbuilt rather than by design.
