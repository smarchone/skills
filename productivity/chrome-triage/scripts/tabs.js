// chrome-triage: read Chrome tabs over Apple Events (osascript, JavaScript flavour). Read-only:
// nothing here closes, moves or opens a tab.
// No debugging port, no extension, no DOM snapshots: titles and URLs for every tab in one shot.
//
//   osascript -l JavaScript tabs.js list                  one TSV row per tab, grouped by window
//   osascript -l JavaScript tabs.js peek <tab> [chars]    page text; needs View > Developer >
//                                                         Allow JavaScript from Apple Events
//
// Tabs and windows are addressed by id: ids stay put while indexes shift.
// CHROME_APP=<name> drives another Chromium browser with the same dictionary (e.g. "Brave Browser").

const MAX_URL = 160;

function run(argv) {
  const env = $.NSProcessInfo.processInfo.environment;
  const appName = ObjC.unwrap(env.objectForKey('CHROME_APP')) || 'Google Chrome';
  const app = Application(appName);
  if (!app.running()) return `error: ${appName} is not running`;
  const [cmd = 'list', ...args] = argv;
  const cmds = { list, peek };
  if (!cmds[cmd]) return `error: unknown command ${cmd} (${Object.keys(cmds).join(' | ')})`;
  return cmds[cmd](app, args);
}

const clean = (s) => String(s ?? '').replace(/[\t\r\n]+/g, ' ');
const cut = (u) => (u.length > MAX_URL ? u.slice(0, MAX_URL) + '…' : u);

function list(app) {
  // Bulk reads: one Apple Event per property for all windows, so hundreds of tabs stay fast.
  const w = app.windows;
  const [wid, mode, act, ids, titles, urls] =
    [w.id(), w.mode(), w.activeTabIndex(), w.tabs.id(), w.tabs.title(), w.tabs.url()];
  const out = ['# tab\tactive\ttitle\turl'];
  wid.forEach((id, i) => {
    out.push(`## window ${id}\t${ids[i].length} tabs\t${mode[i]}`);
    ids[i].forEach((tid, j) =>
      out.push([tid, j + 1 === act[i] ? '*' : '', clean(titles[i][j]), cut(clean(urls[i][j]))].join('\t')));
  });
  const total = ids.reduce((n, t) => n + t.length, 0);
  out.push(`# ${total} tabs in ${wid.length} windows`);
  return out.join('\n');
}

function find(app, tabId) {
  const ids = app.windows.tabs.id();
  for (let i = 0; i < ids.length; i++) {
    const j = ids[i].indexOf(String(tabId));
    if (j >= 0) return app.windows[i].tabs[j];
  }
  return null;
}

function peek(app, [tabId, chars = '800']) {
  const hit = find(app, tabId);
  if (!hit) return `error: no tab ${tabId}`;
  const js = `(function(){var d=document.querySelector('meta[name=description],meta[property="og:description"]');
    var t=(document.body&&document.body.innerText||'').replace(/\\s+/g,' ').trim();
    return (d&&d.content?'[desc] '+d.content+'\\n':'')+t.slice(0,${parseInt(chars, 10) || 800});})()`;
  try {
    return String(hit.execute({ javascript: js }) ?? '');
  } catch (e) {
    return `error: ${e.message} Or fetch the URL instead.`;
  }
}
