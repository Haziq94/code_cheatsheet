const $ = (id) => document.getElementById(id);
const { sheets, tasks } = JSON.parse($("data").textContent);
const sheetById = Object.fromEntries(sheets.map((s) => [s.id, s]));
const entries = sheets.flatMap((s) => s.entries);
const entryById = Object.fromEntries(entries.map((e) => [e.id, e]));
const byTask = Object.groupBy
  ? Object.groupBy(entries.filter((e) => e.task), (e) => e.task)
  : entries.reduce((all, e) => (e.task && (all[e.task] ??= []).push(e), all), {});
const taskIds = Object.keys(tasks).filter((id) => byTask[id]?.length > 1);

const NEUTRAL = { color: "#2b2c30", ink: "#ffffff" };
const PREVIEWS = ["html", "css"];
const FOUR = "    ";
const INDENT = { php: FOUR, python: FOUR, rust: FOUR, java: FOUR, cs: FOUR, powerfx: FOUR, go: "\t" };   // others use two spaces
const ICON = {
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-4-5 4Z"/></svg>',
  add: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};

/* Saved between visits. Storage can be blocked, so the app also works without it. */

const saved = { view: sheets[0].id, task: taskIds[0], pins: [], pads: {}, padLang: "", padOpen: null };
try {
  Object.assign(saved, JSON.parse(localStorage.getItem("code-cheatsheet") ?? "{}"));
} catch {}
saved.pins = saved.pins.filter((id) => entryById[id]);
if (!sheetById[saved.padLang]) saved.padLang = sheets[0].id;
saved.padOpen ??= innerWidth >= 1500;

function save() {
  try {
    localStorage.setItem("code-cheatsheet", JSON.stringify(saved));
  } catch {}
}

const view = { name: "", query: "", shown: [], selected: -1 };
const edits = {};   // entry id -> { original name: new name }

/* Snippets */

const nameIn = (id, key) => edits[id]?.[key] ?? key;
const plainCode = (entry) =>
  entry.code.replace(/«([^»]*)»/g, (_, key) => nameIn(entry.id, key));

function snippetHtml(entry) {
  const seen = new Set();
  return highlight(entry.code, entry.lang).replace(/«([^»]*)»/g, (_, key) => {
    const first = !seen.has(key);
    seen.add(key);
    // `key` comes from highlight(), so it is already escaped.
    const name = edits[entry.id]
      ? escapeHtml(nameIn(entry.id, decode(key)))
      : key;
    return `<span class="var" contenteditable="plaintext-only" role="textbox" spellcheck="false"
      aria-label="Change ${key}" tabindex="${first ? 0 : -1}" data-key="${key}">${name}</span>`;
  });
}

const decode = (html) => html.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));
const noteHtml = (text) => escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");

function cardHtml(entry, showSheet) {
  const sheet = sheetById[entry.sheet];
  const pinned = saved.pins.includes(entry.id);
  const others = view.name === "compare" && !view.query ? [] : [...new Set((byTask[entry.task] ?? [])
    .filter((e) => e.sheet !== entry.sheet)
    .map((e) => sheetById[e.sheet].name))];
  const names = others.length > 4
    ? `${others.slice(0, 3).join(", ")} and ${others.length - 3} more`
    : others.join(", ");
  const canAdd = entry.lang === sheet.lang;

  return `<article class="card" data-id="${entry.id}" style="--chip:${sheet.color};--on-chip:${sheet.ink}">
    <header>
      <h3>${showSheet ? `<span class="chip">${sheet.name}</span>` : ""}<a href="#${entry.id}">${escapeHtml(entry.title)}</a></h3>
      <button type="button" class="icon pin" data-act="pin" aria-pressed="${pinned}" aria-label="Pin ${escapeHtml(entry.title)}" title="Pin">${ICON.pin}</button>
      ${canAdd ? `<button type="button" class="icon" data-act="add" aria-label="Add ${escapeHtml(entry.title)} to scratchpad" title="Add to scratchpad">${ICON.add}</button>` : ""}
      <button type="button" class="copy" data-act="copy" aria-label="Copy ${escapeHtml(entry.title)}">Copy</button>
    </header>
    ${entry.note ? `<p class="note">${noteHtml(entry.note)}</p>` : ""}
    <pre><code>${snippetHtml(entry)}</code></pre>
    ${others.length ? `<a class="also" href="#compare/${entry.task}">Same task in ${names}</a>` : ""}
  </article>`;
}

/* Search */

const haystacks = entries.map((entry) => ({
  entry,
  title: entry.title.toLowerCase(),
  tags: `${entry.tags} ${tasks[entry.task] ?? ""} ${entry.section}`.toLowerCase(),
  note: entry.note.toLowerCase(),
  code: entry.code.replace(/[«»]/g, "").toLowerCase(),
}));
const STOP = new Set(["a", "an", "the", "to", "in", "of", "how", "do", "i", "with", "and", "for"]);

function scoreWord(hay, word) {
  // A whole word counts a little more than the start of one, so "div" is not "divide".
  const starts = (text) => {
    const found = text.split(/[^\w$?@.#-]+/).filter((w) => w.startsWith(word));
    return found.includes(word) ? 1 : found.length ? 0.5 : 0;
  };
  if (starts(hay.title)) return 11.5 + starts(hay.title);
  if (starts(hay.tags)) return 7.5 + starts(hay.tags);
  if (word.length > 2 && hay.title.includes(word)) return 6;
  if (word.length > 2 && hay.tags.includes(word)) return 4;
  if (hay.note.includes(word)) return 3;
  if (hay.code.includes(word)) return 2;
  return 0;
}

function search(query) {
  let list = query.toLowerCase().split(/\s+/).filter(Boolean);
  const named = sheets.filter((s) => list.some((w) => s.aliases.includes(w)));
  const rest = list.filter((w) => !named.some((s) => s.aliases.includes(w)));
  if (rest.length) list = rest;
  else if (named.length) {
    // "python sql" names two sheets, but mostly asks for SQL in Python. Fall back to both sheets.
    const about = named.length < 2 ? [] : haystacks.filter((hay) =>
      named.some((s) => s.id === hay.entry.sheet) &&
      list.every((w) => sheetById[hay.entry.sheet].aliases.includes(w) || scoreWord(hay, w) >= 4));
    const found = about.length ? about.map((hay) => hay.entry) : named.flatMap((s) => s.entries);
    return found.map((entry) => ({ entry, total: 1 }));
  }

  const useful = list.filter((w) => !STOP.has(w));
  if (useful.length) list = useful;

  const found = [];
  let most = 0;
  for (const hay of haystacks) {
    if (named.length && !named.some((s) => s.id === hay.entry.sheet)) continue;
    const points = list.map((word) => scoreWord(hay, word)).filter(Boolean);
    if (!points.length) continue;
    most = Math.max(most, points.length);
    const total = points.reduce((sum, n) => sum + n, 0) - hay.title.length / 100;
    found.push({ entry: hay.entry, matched: points.length, total });
  }
  // Keep the snippets that match the most words, so one odd word does not hide everything.
  return found
    .filter((f) => f.matched === most)
    .sort((a, b) => b.total - a.total);
}

/* Drawing the page */

function currentGroups() {
  if (view.query) {
    const found = search(view.query);
    const here = sheetById[view.name];
    const group = (title, list, max) => ({
      title, best: list[0]?.total ?? 0, entries: list.slice(0, max).map((f) => f.entry),
    });
    if (!here) return [group("Results", found, 60)].filter((g) => g.entries.length);
    const mine = group(here.name, found.filter((f) => f.entry.sheet === here.id), 60);
    const others = group("Other sheets", found.filter((f) => f.entry.sheet !== here.id), 40);
    if (new Set(others.entries.map((e) => e.sheet)).size === 1) {
      others.title = sheetById[others.entries[0].sheet].name;
    }
    // The open sheet comes first, unless another sheet has a much better match.
    const order = others.best >= mine.best * 2 ? [others, mine] : [mine, others];
    return order.filter((g) => g.entries.length);
  }
  if (view.name === "compare") {
    return [{ title: tasks[saved.task], entries: byTask[saved.task] }];
  }
  if (view.name === "pinned") {
    return saved.pins.length
      ? [{ title: "Your pins", entries: saved.pins.map((id) => entryById[id]) }]
      : [];
  }
  const sections = new Map();
  for (const entry of sheetById[view.name].entries) {
    if (!sections.has(entry.section)) sections.set(entry.section, []);
    sections.get(entry.section).push(entry);
  }
  return [...sections].map(([title, list]) => ({ title, entries: list }));
}

function emptyHtml() {
  if (view.query) {
    return `<div class="empty"><h2>No snippet matches “${escapeHtml(view.query)}”</h2>
      <p>Try one plain word for the task, such as loop, file or form.</p></div>`;
  }
  return `<div class="empty"><h2>Nothing pinned yet</h2>
    <p>Use the bookmark button on any snippet to keep it here.</p></div>`;
}

function tipHtml() {
  if (view.query) {
    return `<p class="tip" id="keys"><kbd>↑</kbd> <kbd>↓</kbd> choose, <kbd>Enter</kbd> copy,
      <kbd>Shift</kbd> <kbd>Enter</kbd> add to scratchpad, <kbd>Esc</kbd> clear</p>`;
  }
  const color = (sheetById[view.name] ?? sheets[0]).color;
  return `<p class="tip" id="keys" style="--chip:${color}">Click a <span class="var">marked name</span> to change it
    everywhere in that snippet, then copy.</p>`;
}

function render({ keepScroll = false } = {}) {
  const sheet = sheetById[view.name];
  const { color, ink } = sheet ?? NEUTRAL;
  const root = document.documentElement;
  root.style.setProperty("--lang", color);
  root.style.setProperty("--on-lang", ink);
  root.classList.toggle("dark-ink", ink !== "#ffffff");
  document.querySelector("meta[name=theme-color]").content = color;

  const groups = currentGroups();
  view.shown = groups.flatMap((g) => g.entries);
  view.selected = view.query && view.shown.length ? 0 : -1;

  const count = (n) => `${n} snippet${n === 1 ? "" : "s"}`;
  $("title").textContent = sheet?.name ?? (view.name === "compare" ? "Compare" : "Pinned");
  $("meta").textContent = view.query
    ? `${count(view.shown.length)} found`
    : sheet ? `${sheet.version}, ${count(sheet.entries.length)}`
    : view.name === "compare" ? "One task, every language" : count(saved.pins.length);
  document.title = `${$("title").textContent} - Code cheatsheet`;

  const tab = (id, label) =>
    `<a href="#${id}"${view.name === id ? ' aria-current="page"' : ""}>${label}</a>`;
  $("tabs").innerHTML = sheets.map((s) => tab(s.id, s.name)).join("") +
    `<span class="gap"></span>${tab("compare", "Compare")}${tab("pinned", "Pinned")}`;
  const active = $("tabs").querySelector("[aria-current]");
  $("tabs").scrollLeft = active.offsetLeft - ($("tabs").clientWidth - active.offsetWidth) / 2;

  const comparing = view.name === "compare" && !view.query;
  const links = comparing
    ? taskIds.map((id) => ({ key: id, label: tasks[id], n: byTask[id].length }))
    : groups.map((g, i) => ({
        key: String(i),
        label: g.title,
        n: g.entries.length,
      }));
  $("toc").innerHTML = links.map((l) =>
    `<a href="${comparing ? `#compare/${l.key}` : `#${view.name}`}" data-key="${l.key}"
      ${comparing && l.key === saved.task ? 'aria-current="true"' : ""}><span>${escapeHtml(l.label)}</span><span>${l.n}</span></a>`).join("");
  $("jump").innerHTML = links.map((l) =>
    `<option value="${l.key}"${comparing && l.key === saved.task ? " selected" : ""}>${escapeHtml(l.label)}</option>`).join("");
  $("jump").hidden = links.length < 2;
  if (comparing) $("toc").querySelector("[aria-current]").scrollIntoView({ block: "nearest" });

  const showSheet = !sheet || Boolean(view.query);
  const top = $("main").scrollTop;
  $("main").innerHTML = view.shown.length
    ? tipHtml() + groups.map((g) => `<section class="group"><h2>${escapeHtml(g.title)}</h2>
        <div class="cards">${g.entries.map((e) => cardHtml(e, showSheet)).join("")}</div></section>`).join("")
    : emptyHtml();
  $("main").scrollTop = keepScroll ? top : 0;
  markSelected();
  markSection();
}

const cardFor = (id) => $("main").querySelector(`[data-id="${CSS.escape(id)}"]`);

function markSelected(scroll) {
  $("main").querySelector(".sel")?.classList.remove("sel");
  const entry = view.shown[view.selected];
  if (!entry) return;
  const card = cardFor(entry.id);
  card.classList.add("sel");
  if (scroll) card.scrollIntoView({ block: "nearest" });
}

function markSection() {
  if (view.name === "compare" && !view.query) return;
  const main = $("main");
  const groups = [...main.querySelectorAll(".group")];
  const edge = main.getBoundingClientRect().top + 80;
  let now = groups.findLastIndex((g) => g.getBoundingClientRect().top <= edge);
  if (main.scrollTop > 0 && main.scrollTop + main.clientHeight >= main.scrollHeight - 2) now = groups.length - 1;
  now = Math.max(now, 0);
  [...$("toc").children].forEach((a, i) =>
    i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  $("jump").selectedIndex = now;
}

function goToSection(key) {
  $("main").querySelectorAll(".group")[key]?.scrollIntoView({ block: "start" });
}

/* The address holds the view: #php, #php/read-a-file, #compare/json, #pinned */

function route() {
  const [name, rest] = decodeURIComponent(location.hash.slice(1)).split("/");
  const known = sheetById[name] || name === "compare" || name === "pinned";
  view.name = known ? name : (sheetById[saved.view] ? saved.view : sheets[0].id);
  if (name === "compare" && taskIds.includes(rest)) saved.task = rest;
  if (!taskIds.includes(saved.task)) saved.task = taskIds[0];
  if (sheetById[view.name]) saved.view = view.name;
  save();

  view.query = "";
  $("q").value = "";
  render();

  const card = sheetById[name] && rest && cardFor(`${name}/${rest}`);
  if (card) {
    card.scrollIntoView({ block: "center" });
    card.classList.add("flash");
    setTimeout(() => card.classList.remove("flash"), 1600);
  }
}

/* Actions */

let toastTimer;
function toast(text, undo) {
  const box = $("toast");
  clearTimeout(toastTimer);
  box.textContent = text;
  if (undo) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Undo";
    button.onclick = () => { undo(); box.textContent = ""; };
    box.append(button);
  }
  toastTimer = setTimeout(() => { box.textContent = ""; }, undo ? 7000 : 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    const before = document.activeElement;
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    before?.focus?.();
    return ok;
  }
}

async function copyEntry(entry) {
  const ok = await copyText(plainCode(entry));
  toast(ok ? `Copied: ${entry.title}` : "Your browser blocked copying. Select the code and press Ctrl+C.");
}

function addEntry(entry) {
  const sheet = sheetById[entry.sheet];
  if (entry.lang !== sheet.lang) {
    toast("This one is not for a code file, so copy it instead");
    return;
  }
  showPad(sheet.id);
  insertInPad(plainCode(entry));
  if (!saved.padOpen && innerWidth > 960) {
    setPadOpen(true);
    cardFor(entry.id)?.scrollIntoView({ block: "nearest" });
  }
  toast(`Added to the ${sheet.name} scratchpad`);
}

function togglePin(entry) {
  const at = saved.pins.indexOf(entry.id);
  if (at < 0) saved.pins.push(entry.id);
  else saved.pins.splice(at, 1);
  save();
  if (view.name === "pinned" && !view.query) {
    render({ keepScroll: true });
    if (at >= 0) {
      toast("Unpinned", () => {
        saved.pins.splice(at, 0, entry.id);
        save();
        render({ keepScroll: true });
      });
    }
    return;
  }
  cardFor(entry.id)?.querySelector(".pin").setAttribute("aria-pressed", String(at < 0));
  toast(at < 0 ? "Pinned" : "Unpinned");
}

const ACTIONS = { copy: copyEntry, add: addEntry, pin: togglePin };

/* Scratchpad: one text per sheet */

const padText = $("padText");
const padCursor = {};   // sheet id -> where to insert next

$("padLang").innerHTML = sheets.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");

function showPad(id) {
  if (id !== saved.padLang || !padText.dataset.ready) {
    saved.padLang = id;
    padText.value = saved.pads[id] ?? "";
    padText.dataset.ready = "yes";
  }
  $("padLang").value = id;
  padText.placeholder = "Add snippets with the + button, or type here.";
  drawPad();
  save();
}

function drawPad() {
  $("padView").innerHTML = `${highlight(padText.value, sheetById[saved.padLang].lang)}\n`;
  const previews = PREVIEWS.includes(saved.padLang);
  document.querySelector(".preview").hidden = !previews;
  if (previews) schedulePreview();
}

function padChanged() {
  saved.pads[saved.padLang] = padText.value;
  save();
  drawPad();
}

function setPadOpen(open) {
  saved.padOpen = open;
  save();
  document.body.classList.toggle("pad-open", open);
  $("padToggle").setAttribute("aria-expanded", String(open));
  if (open) drawPad();
}

function insertInPad(code) {
  const text = padText.value;
  const at = Math.min(padCursor[saved.padLang] ?? text.length, text.length);
  const lineStart = text.lastIndexOf("\n", at - 1) + 1;
  const onLine = text.slice(lineStart, at);

  let block;
  if (!onLine.trim()) {
    // On an empty or indented line: keep that indent for every line.
    block = code.replaceAll("\n", `\n${onLine}`);
    if (!onLine && lineStart > 0 && text[lineStart - 2] !== "\n") block = `\n${block}`;
  } else {
    block = `\n\n${code}`;
  }
  if (text[at] !== "\n") block += "\n";

  padText.setRangeText(block, at, at, "end");
  padCursor[saved.padLang] = padText.selectionStart;
  padChanged();
  const editor = document.querySelector(".editor");
  if (at === text.length) editor.scrollTop = editor.scrollHeight;
}

let previewTimer;
function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    if (!document.body.classList.contains("pad-open")) return;
    const html = saved.pads.html ?? "";
    const css = saved.pads.css ?? "";
    $("previewNote").textContent = html.trim()
      ? "Preview of the HTML and CSS scratchpads together"
      : "Add some HTML to see a preview";
    const style = `<style>${css.replaceAll("</style", "<\\/style")}</style>`;
    // Last, so the scratchpad wins over styles already in the page.
    const page = html.includes("</head>")
      ? html.replace("</head>", () => `${style}</head>`)
      : `<!doctype html><meta charset="utf-8">${style}${html}`;
    $("preview").srcdoc = html.trim() ? page : "";
  }, 300);
}

/* Events */

$("main").addEventListener("click", (e) => {
  const button = e.target.closest("[data-act]");
  if (!button) return;
  ACTIONS[button.dataset.act](entryById[button.closest(".card").dataset.id]);
});

// Select the whole name on focus. A mouse click then places its own cursor,
// so the click that brought the focus has to select it again.
let freshName = null;
$("main").addEventListener("focusin", (e) => {
  freshName = e.target.dataset.key ? e.target : null;
  if (freshName) getSelection().selectAllChildren(freshName);
});
$("main").addEventListener("click", (e) => {
  if (freshName && e.target === freshName && getSelection().isCollapsed) {
    getSelection().selectAllChildren(freshName);
  }
  freshName = null;
});

$("main").addEventListener("input", (e) => {
  const { key } = e.target.dataset;
  if (!key) return;
  const card = e.target.closest(".card");
  const name = e.target.textContent.replace(/[\r\n]+/g, " ");
  (edits[card.dataset.id] ??= {})[key] = name;
  for (const twin of card.querySelectorAll(".var")) {
    if (twin !== e.target && twin.dataset.key === key) twin.textContent = name;
  }
});

function resetName(target) {
  const card = target.closest(".card");
  delete edits[card.dataset.id]?.[target.dataset.key];
  for (const twin of card.querySelectorAll(".var")) {
    if (twin.dataset.key === target.dataset.key) twin.textContent = target.dataset.key;
  }
}

$("main").addEventListener("focusout", (e) => {
  if (e.target.dataset.key && !e.target.textContent.trim()) resetName(e.target);
});

$("main").addEventListener("keydown", (e) => {
  if (!e.target.dataset.key) return;
  if (e.key === "Enter") {
    e.preventDefault();
    const entry = entryById[e.target.closest(".card").dataset.id];
    e.target.blur();
    copyEntry(entry);
  } else if (e.key === "Escape") {
    resetName(e.target);
    e.target.blur();
  }
});

let scrollFrame;
$("main").addEventListener("scroll", () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(markSection);
});

$("toc").addEventListener("click", (e) => {
  const link = e.target.closest("a");
  if (!link || (view.name === "compare" && !view.query)) return;
  e.preventDefault();
  goToSection(link.dataset.key);
});

$("jump").addEventListener("change", (e) => {
  if (view.name === "compare" && !view.query) location.hash = `compare/${e.target.value}`;
  else goToSection(e.target.value);
});

$("tabs").addEventListener("click", (e) => {
  // The address does not change when the open tab is clicked, so redraw here.
  const link = e.target.closest("a");
  if (link && link.hash === location.hash) route();
});

$("q").addEventListener("input", (e) => {
  view.query = e.target.value.trim();
  render();
});

$("q").addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    view.selected = Math.max(0, Math.min(view.shown.length - 1, view.selected + step));
    markSelected(true);
  } else if (e.key === "Enter") {
    e.preventDefault();
    const entry = view.shown[view.selected];
    if (entry) (e.shiftKey ? addEntry : copyEntry)(entry);
  } else if (e.key === "Escape") {
    e.preventDefault();
    if (e.target.value) {
      e.target.value = "";
      view.query = "";
      render();
    } else {
      e.target.blur();
    }
  }
});

document.addEventListener("keydown", (e) => {
  const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
  const slash = e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
  const ctrlK = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey);
  if (!slash && !ctrlK) return;
  e.preventDefault();
  $("q").focus();
  $("q").select();
});

$("padToggle").addEventListener("click", () => setPadOpen(!saved.padOpen));
$("padClose").addEventListener("click", () => {
  setPadOpen(false);
  $("padToggle").focus();
});
$("padLang").addEventListener("change", (e) => showPad(e.target.value));
$("padCopy").addEventListener("click", async () => {
  if (!padText.value) return toast("The scratchpad is empty");
  toast(await copyText(padText.value) ? "Copied the scratchpad" : "Your browser blocked copying");
});
$("padSave").addEventListener("click", () => {
  if (!padText.value) return toast("The scratchpad is empty");
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([padText.value], { type: "text/plain" }));
  link.href = url;
  link.download = sheetById[saved.padLang].file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("padClear").addEventListener("click", () => {
  const id = saved.padLang;
  const old = padText.value;
  if (!old) return;
  const put = (text) => {
    showPad(id);
    padText.value = text;
    delete padCursor[id];
    padChanged();
  };
  put("");
  toast(`Cleared the ${sheetById[id].name} scratchpad`, () => put(old));
});

padText.addEventListener("input", padChanged);
for (const type of ["keyup", "click", "input", "blur"]) {
  padText.addEventListener(type, () => { padCursor[saved.padLang] = padText.selectionStart; });
}
padText.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    padText.blur();
    $("padCopy").focus();
  } else if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    const indent = INDENT[sheetById[saved.padLang].lang] ?? "  ";
    // execCommand keeps the browser's own undo history.
    if (!document.execCommand("insertText", false, indent)) {
      padText.setRangeText(indent, padText.selectionStart, padText.selectionEnd, "end");
      padChanged();
    }
  }
});

addEventListener("hashchange", route);
showPad(saved.padLang);
setPadOpen(saved.padOpen);
route();
