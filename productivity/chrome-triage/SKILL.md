---
name: chrome-triage
description: >-
  Triage Chrome tab hell on macOS. Reads every open tab's title and URL in one shot over AppleScript (no DevTools, no extension), clusters them by topic and intent, flags duplicates and dead tabs, and proposes what to close, keep or read later. Read-only: it never closes, moves or opens a tab. Use when the user has too many tabs, asks what's open in Chrome, wants tabs sorted, grouped, cleaned up or summarized, or runs /chrome-triage.
argument-hint: "[focus, e.g. 'only the stale ones' or 'just the research tabs']"
---

# Chrome Triage

Ninety tabs open, and each was "just for a second". The user doesn't want a summary of every page. They
want to know what they were doing, what's done, and what they can close.

The work splits in two. `scripts/tabs.js` (next to this file) is a dumb, deterministic pipe: Apple Events
read titles and URLs straight out of Chrome in well under a second. You do the triage on that list.

```sh
T="osascript -l JavaScript <skill-dir>/scripts/tabs.js"
$T list                      # every tab: id, * if active, title, url (cut at 160 chars), grouped by window
$T peek <tab> [chars]        # page description + first N chars of text (default 800)
```

Tabs are addressed by **id** from `list`. For Brave or Edge
(same scripting dictionary), set `CHROME_APP="Brave Browser"`. No script on disk (running as a
command)? Stop and tell the user to install the skill: `npx skills add smarchone/skills/productivity/chrome-triage`.

## 1. Read
Run `list` once. The first run triggers a macOS prompt to let the terminal control Chrome: tell the
user to allow it. Never use `peek` on every tab. The title and URL settle most of them.

## 2. Triage
Group tabs by **what the user was doing**, not by domain: "debugging the Kafka consumer", "comparing
note apps", "the trip". A domain is a hint, not a cluster. Then put every tab in one bucket:

- **Close**: exact or near duplicates (same URL ignoring `#…` and tracking params), blank, new-tab and
  error pages, search result pages that already have an open result, sign-in and redirect pages,
  pages that are finished (a merged PR, a sent form, a shipped order).
- **Read later**: articles, videos and papers the user hasn't read and isn't using right now.
- **Keep**: tied to work in progress, active tabs (`*`), docs the user is editing.
- **Unclear**: say why in a few words. Only these get a `peek` (at most ~10), or a WebFetch for a
  public URL when peek is off.

Show one compact block per cluster: cluster name, tab count, one line per tab (short title and bucket),
then the totals ("95 tabs: close 41, read later 22, keep 27, unclear 5"). Lead with the biggest win.
If the user passed a focus, triage only that.

## 3. Hand it back
The skill is **read-only**: it has no command that closes, moves or opens a tab, and you never change
Chrome any other way either (no AppleScript of your own, no DevTools, no keystrokes). The user acts on
the triage themselves.

- Make acting easy: in each cluster, list the close candidates together so the user can sweep them.
- **Read later**: on request, write `- [title](url) (cluster)` lines to a file the user names. That
  touches a file, never Chrome.
- Tab groups: Chrome's Apple Events don't expose them. Suggest a group name per cluster that the user
  can make with right-click > Add tab to group.

## Peek is off by default
`peek` runs JavaScript in the page, which Chrome blocks until the user enables
**View > Developer > Allow JavaScript from Apple Events**. If it fails, say so once and fall back to
WebFetch for public pages. Don't ask the user to change the setting unless many tabs are unclear.

## Gotchas
- With two Chrome instances running (say, one launched by a DevTools or automation tool), Apple Events
  reach only one of them. If the tab count looks wrong, ask the user which instance they mean.
- Incognito windows show up as `incognito` in the window line. Leave them out unless asked.
