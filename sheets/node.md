---
id: node
order: 6
color: "#3C7A38"
ink: "#ffffff"
name: Node.js
version: 22+
lang: js
file: app.js
aliases: node nodejs node.js js javascript
---

## JavaScript basics

### Print output
<!-- tags: console log hello world error table debug | task: print -->
```js
console.log("Hello, «World»!");
console.error("This goes to stderr");
console.table([{ id: 1, name: "Ada" }]);

console.time("work");
console.timeEnd("work");
```

### Variables and types
Use `const` by default, and `let` only when the value changes.
<!-- tags: let const var string number boolean null undefined convert | task: variables -->
```js
const «name» = "Ada";
let count = 0;
count += 1;

const number = Number("42");
const text = String(42);

typeof «name»;             // "string"
Array.isArray([1, 2]);   // true
```

### Handle missing values
<!-- tags: null undefined optional chaining nullish default ?? ?. | task: missing -->
```js
const city = user?.address?.city;
const limit = options.limit ?? 20;   // only null or undefined
options.page ??= 1;

user.save?.();                       // call it if it exists
```

### Unpack and copy objects
<!-- tags: destructure spread rest clone merge -->
```js
const { «name», age = 0, ...rest } = user;
const [first, , third] = items;

const updated = { ...user, age: 37 };
const joined = [...first10, ...next10];
const deepCopy = structuredClone(user);
```

### Import and export
Set `"type": "module"` in package.json to use `import`.
<!-- tags: module esm commonjs require default named -->
```js
// «math».js
export const add = (a, b) => a + b;
export default class Calculator {}

// app.js
import Calculator, { add } from "./«math».js";
import * as math from "./«math».js";
import { readFile } from "node:fs/promises";

const lazy = await import("./«math».js");
```

## Strings

### Put values in a string
<!-- tags: template literal interpolate backtick currency intl | task: string-format -->
```js
const «name» = "Ada";
const total = 1234.5;

`Hi ${«name»}, you owe ${total.toFixed(2)}`;
String(7).padStart(3, "0");     // "007"

new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "«USD»",
}).format(total);               // "$1,234.50"
```

### Split and join
<!-- tags: array csv separator lines | task: split-join -->
```js
const parts = "red,green,blue".split("«,»");
const line = parts.join(" | ");

const rows = text.split(/\r?\n/);
const letters = [..."héllo"];
```

### Change and search text
<!-- tags: replace trim uppercase includes slice substring -->
```js
text.trim();
text.toUpperCase();
text.replaceAll("old", "«new»");
text.includes("«needle»");
text.startsWith("http");
text.slice(0, 10);
text.slice(-3);        // the last three
```

### Match a pattern
<!-- tags: regex regexp match replace test groups | task: regex -->
```js
const m = text.match(/(?<year>\d{4})-(?<month>\d{2})/);
if (m) console.log(m.groups.year, m.groups.month);

/^\d+$/.test("123");                  // true
const tags = text.match(/#\w+/g) ?? [];
const clean = text.replace(/\s+/g, " ");
```

## Arrays and objects

### Add and remove items
<!-- tags: list push pop shift unshift splice slice | task: list -->
```js
const «items» = ["a", "b"];
«items».push("c");
«items».unshift("z");

const last = «items».pop();
const first = «items».shift();
«items».splice(1, 1);              // remove one at index 1

«items».at(-1);
«items».includes("a");
«items».length;
```

### Use keys and values
<!-- tags: object map dictionary entries keys delete | task: dictionary -->
```js
const «user» = { name: "Ada", age: 36 };
«user».email = "ada@example.com";
delete «user».age;

if ("name" in «user») console.log(«user».name);
for (const [key, value] of Object.entries(«user»)) {
  console.log(key, value);
}

const seen = new Map([["a", 1]]);
seen.set("b", 2);
seen.get("a");
seen.has("z");
```

### Map, filter and reduce
<!-- tags: transform find some every sum group unique flat | task: map-filter -->
```js
const «prices» = [5, 12, 30];

const doubled = «prices».map((p) => p * 2);
const cheap = «prices».filter((p) => p < 20);
const total = «prices».reduce((sum, p) => sum + p, 0);

const found = «prices».find((p) => p > 10);
«prices».some((p) => p > 20);
«prices».every((p) => p > 0);

const unique = [...new Set(«prices»)];
const byCity = Object.groupBy(users, (u) => u.city);
```

### Sort
Plain `sort()` compares as text, so give it a function for numbers.
<!-- tags: order compare tosorted reverse localecompare | task: sort -->
```js
numbers.sort((a, b) => a - b);                    // in place
const newest = numbers.toSorted((a, b) => b - a);   // a copy

«users».sort((a, b) => a.«age» - b.«age»);
«users».sort((a, b) => a.name.localeCompare(b.name));
```

## Control flow

### If and else
<!-- tags: condition ternary branch truthy | task: if -->
```js
if («age» >= 18) {
  console.log("Adult");
} else if («age» >= 13) {
  console.log("Teen");
} else {
  console.log("Child");
}

const label = «age» >= 18 ? "Adult" : "Minor";
```

### Loop over items
<!-- tags: for of in while foreach entries break iterate | task: loop -->
```js
for (const item of «items») {
  console.log(item);
}

for (const [i, item] of «items».entries()) {
  console.log(i, item);
}

for (let i = 0; i < 10; i++) {
  if (i === 3) continue;
  if (i === 8) break;
}
```

### Match a value
<!-- tags: switch case lookup default | task: match -->
```js
switch («status») {
  case 200:
  case 201:
    console.log("OK");
    break;
  case 404:
    console.log("Not found");
    break;
  default:
    console.log("Unknown");
}
```

## Functions and classes

### Write a function
<!-- tags: arrow default rest named parameters return | task: function -->
```js
function «greet»(name, { title = "" } = {}) {
  return title ? `${title} ${name}` : name;
}

const double = (n) => n * 2;
const total = (...nums) => nums.reduce((a, b) => a + b, 0);

«greet»("Ada");
«greet»("Ada", { title: "Dr" });
```

### Write a class
<!-- tags: object oop constructor private getter static extends | task: class -->
```js
class «User» {
  #age;

  constructor(name, age = 0) {
    this.name = name;
    this.#age = age;
  }

  get isAdult() {
    return this.#age >= 18;
  }

  static guest() {
    return new «User»("Guest");
  }
}

class Admin extends «User» {
  constructor(name) {
    super(name, 30);
    this.role = "admin";
  }
}
```

### Catch an error
<!-- tags: exception try finally throw custom cause | task: errors -->
```js
class «NotFoundError» extends Error {
  name = "«NotFoundError»";
}

try {
  throw new «NotFoundError»("No such user");
} catch (err) {
  if (err instanceof «NotFoundError») {
    console.error(err.message);
  } else {
    throw new Error("Lookup failed", { cause: err });
  }
} finally {
  console.log("Always runs");
}
```

## Async

### Wait for several things at once
<!-- tags: promise all allsettled await parallel concurrent race | task: async -->
```js
async function «loadUser»(id) {
  const res = await fetch(`https://api.example.com/users/${id}`);
  return res.json();
}

const [a, b] = await Promise.all([«loadUser»(1), «loadUser»(2)]);

const results = await Promise.allSettled([«loadUser»(1)]);
for (const r of results) {
  if (r.status === "fulfilled") console.log(r.value);
  else console.error(r.reason);
}
```

### Wait, repeat and debounce
<!-- tags: timer settimeout setinterval sleep delay -->
```js
import { setTimeout as sleep } from "node:timers/promises";

await sleep(«1000»);

const timer = setInterval(() => console.log("tick"), «1000»);
clearInterval(timer);

function debounce(fn, ms = 300) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), ms);
  };
}
```

### Call an API
`fetch` does not throw on 404 or 500, so check `res.ok`.
<!-- tags: http request get post fetch json timeout rest | task: http-get -->
```js
const res = await fetch("«https://api.example.com/users»", {
  signal: AbortSignal.timeout(10_000),
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const users = await res.json();

await fetch("«https://api.example.com/users»", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ada" }),
});
```

### Send and listen for events
<!-- tags: eventemitter on emit once listener -->
```js
import { EventEmitter } from "node:events";

const «orders» = new EventEmitter();

«orders».on("paid", (id) => console.log("Paid", id));
«orders».once("paid", () => console.log("The first one"));
«orders».emit("paid", 42);
```

## Files and data

### Read a file
<!-- tags: fs readfile load lines stream | task: read-file -->
```js
import { open, readFile } from "node:fs/promises";

const text = await readFile("«notes.txt»", "utf8");

// line by line, for large files
const file = await open("«notes.txt»");
for await (const line of file.readLines()) {
  console.log(line);
}
```

### Write a file
<!-- tags: fs writefile save append mkdir create | task: write-file -->
```js
import { appendFile, mkdir, writeFile } from "node:fs/promises";

await mkdir("out", { recursive: true });
await writeFile("out/«notes.txt»", "Hello\n");
await appendFile("out/«notes.txt»", "One more line\n");
```

### Work with folders and paths
<!-- tags: path join dirname readdir exists delete rm -->
```js
import { existsSync } from "node:fs";
import { readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

const file = path.join(import.meta.dirname, "«data»", "a.csv");
path.extname(file);     // ".csv"
path.basename(file);    // "a.csv"

if (existsSync(file)) console.log((await stat(file)).size);

const names = await readdir("«data»", { recursive: true });
await rm("tmp", { recursive: true, force: true });
```

### Read and write JSON
<!-- tags: parse stringify file | task: json -->
```js
import { readFile, writeFile } from "node:fs/promises";

const data = JSON.parse(await readFile("«data.json»", "utf8"));
data.updated = true;
await writeFile("«data.json»", JSON.stringify(data, null, 2));
```

### Copy large files with streams
<!-- tags: stream pipeline gzip compress pipe -->
```js
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(
  createReadStream("«big.log»"),
  createGzip(),
  createWriteStream("«big.log».gz"),
);
```

### Work with dates
<!-- tags: time date format iso timezone intl now | task: dates -->
```js
const now = new Date();
now.toISOString();

new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "«Asia/Kuala_Lumpur»",
}).format(now);

const later = new Date(now);
later.setDate(later.getDate() + 7);

const start = new Date("2026-01-01T00:00:00Z");
const days = Math.floor((now - start) / 86_400_000);
```

### Read an environment variable
Load a file with `node --env-file=.env app.js`.
<!-- tags: process env dotenv config secret | task: env -->
```js
const port = Number(process.env.«PORT» ?? 3000);

if (!process.env.API_KEY) {
  console.error("API_KEY is not set");
  process.exit(1);
}
```

### Query a database
Needs `npm install pg`. Pass values as `$1`, never inside the string.
<!-- tags: postgres sql pg pool select insert transaction | task: database -->
```js
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const { rows } = await pool.query(
  "SELECT id, name FROM «users» WHERE email = $1",
  ["ada@example.com"],
);
console.log(rows[0]?.name);

await pool.query("INSERT INTO «users» (name) VALUES ($1)", ["Ada"]);
await pool.end();
```

## Servers

### Build an API with Express
Needs `npm install express`.
<!-- tags: server route rest endpoint middleware http | task: http-server -->
```js
import express from "express";

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.get("/«users»/:id", (req, res) => {
  res.json({ id: req.params.id, page: req.query.page });
});

app.post("/«users»", (req, res) => {
  res.status(201).json(req.body);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(3000, () => console.log("http://localhost:3000"));
```

### Build a server with no packages
<!-- tags: http createserver request response native -->
```js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET" && url.pathname === "/«hello»") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404).end("Not found");
});

server.listen(3000);
```

### Handle a form
<!-- tags: post body urlencoded validate express | task: form -->
```js
app.use(express.urlencoded({ extended: false }));

app.post("«/signup»", (req, res) => {
  const email = String(req.body?.email ?? "").trim();

  if (!email.includes("@")) {
    return res.status(400).send("Enter a valid email");
  }
  res.redirect(303, "/welcome");
});
```

### Hash and check a password
<!-- tags: crypto scrypt login security salt random uuid | task: password -->
```js
import {
  randomBytes, scryptSync, timingSafeEqual,
} from "node:crypto";

function «hashPassword»(password) {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

function checkPassword(password, saved) {
  const [salt, key] = saved
    .split(":")
    .map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(scryptSync(password, salt, 64), key);
}
```

## Tools

### Start a project with npm
<!-- tags: npm init install package dependency scripts npx | task: new-project -->
```sh
npm init -y
npm pkg set type=module
npm install «express»
npm install --save-dev prettier
npm ci
npm outdated
```

### Add scripts to package.json
Run one with `npm run dev`. `--watch` restarts on every save.
<!-- tags: npm run scripts dev start watch nodemon -->
```json
{
  "name": "«my-app»",
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file=.env app.js",
    "start": "node app.js",
    "test": "node --test"
  }
}
```

### Write a test
Run it with `node --test`. No packages needed.
<!-- tags: node:test assert mock unit testing | task: test -->
```js
import assert from "node:assert/strict";
import { test } from "node:test";

test("«adds two numbers»", () => {
  assert.equal(1 + 2, 3);
  assert.deepEqual([1, 2], [1, 2]);
});

test("throws on bad input", async () => {
  assert.throws(() => JSON.parse("{"), SyntaxError);
  await assert.rejects(Promise.reject(new Error("no")));
});
```

### Read command-line arguments
<!-- tags: argv parseargs cli script flags | task: cli-args -->
```js
import { parseArgs } from "node:util";

// node app.js photo.png --limit=5 -v
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    limit: { type: "string", default: "10" },
    verbose: { type: "boolean", short: "v" },
  },
});

console.log(positionals[0], Number(values.limit), values.verbose);
```

### Run another program
<!-- tags: child_process exec spawn shell command | task: run-command -->
```js
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

const { stdout } = await run("«git»", ["--version"]);
console.log(stdout.trim());
```
