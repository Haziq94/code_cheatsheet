// Turns sheets/*.md and src/* into one self-contained index.html, and into dist/, the version to publish.
//   node build.mjs           build once
//   node build.mjs --serve   rebuild on every page load, at http://localhost:4747
import { createHash } from "node:crypto";
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const read = (...parts) =>
  readFileSync(path.join(root, ...parts), "utf8").replaceAll("\r\n", "\n");

const slug = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function parseSheet(file, tasks) {
  const fail = (line, message) => {
    throw new Error(`sheets/${file}:${line} ${message}`);
  };
  const lines = read("sheets", file).split("\n");
  const sheet = { entries: [] };

  let i = 0;
  if (lines[i++] !== "---") fail(1, "must start with a --- header");
  for (; lines[i] !== "---"; i++) {
    const m = lines[i]?.match(/^(\w+):\s*(.*)$/);
    if (!m) fail(i + 1, "expected `key: value` or the closing ---");
    sheet[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
  }
  for (const key of ["id", "order", "name", "version", "lang", "file", "color", "ink"]) {
    if (!sheet[key]) fail(1, `the header is missing "${key}"`);
  }
  sheet.order = Number(sheet.order);
  sheet.aliases = (sheet.aliases ?? "").split(/\s+/).filter(Boolean);

  let section = "";
  let entry = null;
  const finish = () => {
    if (!entry) return;
    if (!entry.code) fail(entry.line, `"${entry.title}" has no code block`);
    delete entry.line;
    sheet.entries.push(entry);
    entry = null;
  };

  for (i++; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("## ")) {
      finish();
      section = line.slice(3).trim();
    } else if (line.startsWith("### ")) {
      finish();
      if (!section) fail(i + 1, "add a ## section before the first ### entry");
      const title = line.slice(4).trim();
      const id = `${sheet.id}/${slug(title)}`;
      if (sheet.entries.some((e) => e.id === id)) fail(i + 1, `"${title}" is used twice`);
      entry = { id, title, section, sheet: sheet.id, note: "", tags: "", line: i + 1 };
    } else if (line.startsWith("```")) {
      if (!entry) fail(i + 1, "code block outside an entry");
      if (entry.code) fail(i + 1, "an entry holds one code block");
      const start = i;
      entry.lang = line.slice(3).trim() || sheet.lang;
      const code = [];
      while (lines[++i] !== "```") {
        if (i >= lines.length) fail(start + 1, "this code block is never closed");
        code.push(lines[i]);
      }
      entry.code = code.join("\n");
    } else if (line.startsWith("<!--")) {
      const m = line.match(/^<!-- tags: (.*?)(?: \| task: ([\w-]+))? -->$/);
      if (!m || !entry) fail(i + 1, "expected <!-- tags: words | task: name -->");
      entry.tags = m[1];
      if (m[2]) {
        if (!(m[2] in tasks)) fail(i + 1, `"${m[2]}" is not in src/tasks.json`);
        entry.task = m[2];
      }
    } else if (line.trim()) {
      if (!entry) fail(i + 1, "text outside an entry");
      entry.note = `${entry.note} ${line.trim()}`.trim();
    }
  }
  finish();
  return sheet;
}

function build() {
  const tasks = JSON.parse(read("src", "tasks.json"));
  const sheets = readdirSync(path.join(root, "sheets"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => parseSheet(file, tasks))
    .sort((a, b) => a.order - b.order);

  // "<" is escaped so snippets cannot close the surrounding script element.
  const data = JSON.stringify({ sheets, tasks }).replaceAll("<", "\\u003c");
  const parts = {
    STYLE: read("src", "style.css"),
    DATA: data,
    SCRIPT: `${read("src", "highlight.js")}\n${read("src", "app.js")}`,
  };
  const html = read("src", "template.html").replace(
    /\/\*(STYLE|DATA|SCRIPT)\*\//g,
    (_, name) => parts[name],
  );
  writeFileSync(path.join(root, "index.html"), html);
  return { html, sheets };
}

// dist/ holds the same page plus what a browser needs to install it as an app.
function buildSite(html) {
  const dist = path.join(root, "dist");
  rmSync(dist, { recursive: true, force: true });
  cpSync(path.join(root, "public"), dist, { recursive: true });
  const page = html.replace("</head>", () => `${read("src", "pwa.html")}</head>`);
  writeFileSync(path.join(dist, "index.html"), page);

  const files = readdirSync(dist, { recursive: true })
    .filter((file) => path.extname(file))
    .map((file) => file.replaceAll("\\", "/"))
    .sort();
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update(readFileSync(path.join(dist, file)));
  const worker = read("src", "sw.js")
    .replace("/*HASH*/", hash.digest("hex").slice(0, 12))
    // Cloudflare redirects /index.html to /, so the page is saved under /.
    .replace("/*FILES*/", files.map((file) => JSON.stringify(file === "index.html" ? "/" : `/${file}`)).join(", "));
  writeFileSync(path.join(dist, "sw.js"), worker);
}

if (process.argv.includes("--serve")) {
  const port = Number(process.env.PORT ?? 4747);
  createServer((req, res) => {
    if (new URL(req.url, "http://localhost").pathname !== "/") {
      res.writeHead(404).end();
      return;
    }
    try {
      const { html } = build();
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(html);
    } catch (err) {
      console.error(err.message);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end(err.message);
    }
  }).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
} else {
  try {
    const { sheets, html } = build();
    buildSite(html);
    for (const s of sheets) console.log(`${s.name.padEnd(12)}${s.entries.length} snippets`);
    console.log(`index.html ${Math.round(html.length / 1024)} KB`);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
