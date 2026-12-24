---
id: typescript
order: 8
color: "#2B6CB5"
ink: "#ffffff"
name: TypeScript
version: 5.9+
lang: ts
file: app.ts
aliases: typescript ts tsx
---

## Basics

### Variables and types
TypeScript works out most types itself. Add one when it cannot.
<!-- tags: annotation string number boolean infer unknown any let const | task: variables -->
```ts
let «name»: string = "Ada";
let age = 36;                      // inferred as number
let nickname: string | null = null;

const data: unknown = JSON.parse("42");   // check before use
const sizes = ["s", "m", "l"] as const;   // exact, read-only values
```

### Describe an object
<!-- tags: type alias shape optional readonly property nested -->
```ts
type «User» = {
  readonly id: number;
  name: string;
  email?: string;              // may be missing
  address: { city: string };
};

const user: «User» = {
  id: 1,
  name: "Ada",
  address: { city: "London" },
};
```

### Choose between type and interface
Both describe objects. Use `interface` for shapes that others extend, and `type` for unions and everything else.
<!-- tags: extends intersection difference declare -->
```ts
interface «Animal» {
  name: string;
}
interface Dog extends «Animal» {
  bark(): void;
}

type Cat = «Animal» & { purr(): void };
type Pet = Dog | Cat;
```

### Lists and tuples
<!-- tags: array readonly fixed length push | task: list -->
```ts
const «items»: string[] = ["a", "b"];
«items».push("c");

const point: [x: number, y: number] = [3, 4];
const [x, y] = point;

const fixed: readonly number[] = [1, 2, 3];   // no push or sort
const mixed: (string | number)[] = ["a", 1];
```

### Dictionaries
<!-- tags: record map object index signature key value | task: dictionary -->
```ts
const «ages»: Record<string, number> = { Ada: 36 };
«ages»["Sam"] = 20;

type Role = "admin" | "editor";
const labels: Record<Role, string> = {   // every role is required
  admin: "Admin",
  editor: "Editor",
};

const seen = new Map<number, string>();
seen.set(1, "one");
```

### Allow only certain values
One list gives you both the values and the type, so an `enum` is rarely needed.
<!-- tags: enum union literal constant as const options | task: enum -->
```ts
const STATUSES = ["draft", "live", "archived"] as const;
type «Status» = (typeof STATUSES)[number];

let status: «Status» = "draft";

function is«Status»(value: string): value is «Status» {
  return (STATUSES as readonly string[]).includes(value);
}
```

### Check an object but keep its exact type
<!-- tags: satisfies operator config validate literal -->
```ts
type Theme = Record<string, string | number>;

const «theme» = {
  color: "#2b6cb5",
  gap: 8,
} satisfies Theme;

«theme».color.toUpperCase();   // still known to be a string
«theme».gap.toFixed(1);        // still known to be a number
```

### Tell the compiler what you know
These are promises, not checks. Prefer a real check when you can.
<!-- tags: as assertion cast non-null bang dom element -->
```ts
const input = document.querySelector("«#email»") as HTMLInputElement;
const app = document.getElementById("«app»")!;   // not null

// the same as the first line, without a promise
const field = document.querySelector<HTMLInputElement>("«#email»");
console.log(field?.value);
```

## Narrow a type

### Check the type first
After a check, TypeScript knows the type inside that branch.
<!-- tags: typeof instanceof in narrowing union guard array.isarray | task: if -->
```ts
function «describe»(value: string | number | Date | string[]) {
  if (typeof value === "string") return value.toUpperCase();
  if (typeof value === "number") return value.toFixed(2);
  if (value instanceof Date) return value.toISOString();
  return value.join(", ");     // only string[] is left
}
```

### Handle a missing value
<!-- tags: null undefined optional chaining nullish strictnullchecks | task: missing -->
```ts
type User = { name: string; address?: { city: string } };

function «cityOf»(user: User | null): string {
  return user?.address?.city ?? "Unknown";
}

function «shout»(user: User | null): string {
  if (!user) return "";
  return user.name.toUpperCase();   // no longer null here
}
```

### Model states that cannot mix
The `never` line stops the build if you add a state and forget to handle it.
<!-- tags: discriminated tagged union switch exhaustive never kind | task: match -->
```ts
type «Request» =
  | { state: "loading" }
  | { state: "done"; data: string[] }
  | { state: "failed"; error: Error };

function show(request: «Request»): string {
  switch (request.state) {
    case "loading":
      return "Loading";
    case "done":
      return `${request.data.length} items`;
    case "failed":
      return request.error.message;
    default: {
      const missed: never = request;
      return missed;
    }
  }
}
```

### Write your own type check
<!-- tags: type guard predicate is unknown validate -->
```ts
type «User» = { name: string };

function is«User»(value: unknown): value is «User» {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string"
  );
}

const data: unknown = JSON.parse('{"name":"Ada"}');
if (is«User»(data)) console.log(data.name);
```

### Catch an error
A caught value is `unknown`, because anything can be thrown.
<!-- tags: try catch exception unknown instanceof custom | task: errors -->
```ts
class «NotFoundError» extends Error {
  readonly id: number;

  constructor(id: number) {
    super(`No item ${id}`);
    this.id = id;
  }
}

try {
  throw new «NotFoundError»(7);
} catch (err) {
  if (err instanceof «NotFoundError») console.log(err.id);
  else if (err instanceof Error) console.log(err.message);
  else throw err;
}
```

## Functions

### Write a function
<!-- tags: parameter return optional default rest arrow void | task: function -->
```ts
function «greet»(name: string, title?: string): string {
  return title ? `${title} ${name}` : name;
}

const add = (a: number, b = 0): number => a + b;

function logAll(...lines: string[]): void {
  for (const line of lines) console.log(line);
}

«greet»("Ada");
«greet»("Ada", "Dr");
```

### Take named options
<!-- tags: object parameter destructure defaults settings -->
```ts
type «ResizeOptions» = {
  width: number;
  height?: number;
};

function «resize»({ width, height = 100 }: «ResizeOptions») {
  return `${width}x${height}`;
}

«resize»({ width: 200 });
```

### Pass a function to a function
<!-- tags: callback type signature higher order event handler -->
```ts
type «Handler» = (message: string, code: number) => void;

function «subscribe»(handler: «Handler»): () => void {
  const timer = setInterval(() => handler("tick", 1), 1000);
  return () => clearInterval(timer);
}

const stop = «subscribe»((message) => console.log(message));
stop();
```

### Give one function several signatures
Try a union or a generic first. Use this when the result depends on the input.
<!-- tags: overload signature multiple -->
```ts
function «parse»(value: string): number;
function «parse»(value: string[]): number[];
function «parse»(value: string | string[]) {
  return Array.isArray(value) ? value.map(Number) : Number(value);
}

const one = «parse»("1");             // number
const many = «parse»(["1", "2"]);     // number[]
```

## Generics

### Write code for any type
<!-- tags: generic function type parameter t extends constraint | task: generics -->
```ts
function «last»<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1];
}

function «longest»<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

«last»([1, 2, 3]);             // number | undefined
«longest»("cat", "horse");     // string
```

### Allow only real keys
<!-- tags: keyof property lookup pluck generic indexed access -->
```ts
function «pluck»<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const people = [{ name: "Ada", age: 36 }];
«pluck»(people, "name");     // string[]
«pluck»(people, "age");      // number[]
```

### Return a result instead of throwing
<!-- tags: generic type default error union ok -->
```ts
type «Result»<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function toNumber(text: string): «Result»<number> {
  const value = Number(text);
  return Number.isNaN(value)
    ? { ok: false, error: `Not a number: ${text}` }
    : { ok: true, value };
}

const result = toNumber("42");
if (result.ok) console.log(result.value);
else console.error(result.error);
```

## Build types from types

### Reuse part of a type
<!-- tags: utility partial pick omit required readonly record -->
```ts
type «User» = { id: number; name: string; email?: string };

type NewUser = Omit<«User», "id">;
type UserPatch = Partial<NewUser>;           // everything optional
type Preview = Pick<«User», "id" | "name">;
type Complete = Required<«User»>;            // nothing optional
type Frozen = Readonly<«User»>;
type UsersById = Record<number, «User»>;
```

### Take a type from existing code
<!-- tags: typeof returntype awaited parameters keyof indexed element -->
```ts
const «config» = { host: "localhost", port: 3000 };

async function loadUser(id: number) {
  return { id, name: "Ada", tags: ["admin"] };
}

type Config = typeof «config»;
type ConfigKey = keyof Config;                        // "host" | "port"
type User = Awaited<ReturnType<typeof loadUser>>;
type Tag = User["tags"][number];                      // string
type Args = Parameters<typeof loadUser>;              // [id: number]
```

### Change every property of a type
<!-- tags: mapped type keyof template literal rename getters -->
```ts
type User = { name: string; age: number };

type «Nullable»<T> = { [K in keyof T]: T[K] | null };

type «Getters»<T> = {
  [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K];
};

type UserGetters = «Getters»<User>;   // getName(), getAge()
```

### Choose a type with a condition
<!-- tags: conditional infer extends extract exclude nonnullable -->
```ts
type «ElementOf»<T> = T extends readonly (infer Item)[] ? Item : never;
type A = «ElementOf»<string[]>;                   // string

type Status = "draft" | "live" | null;
type Known = NonNullable<Status>;                 // "draft" | "live"
type Hidden = Exclude<Known, "live">;             // "draft"
type Shown = Extract<Known, "live" | "paused">;   // "live"
```

### Describe text with a pattern
<!-- tags: template literal type string format route -->
```ts
type Size = "sm" | "lg";
type Color = "red" | "blue";
type «ClassName» = `${Color}-${Size}`;   // "red-sm" | "red-lg" | ...

type Route = `/${string}`;
const home: Route = "/«home»";
```

## Classes

### Write a class
<!-- tags: object oop private readonly static getter constructor | task: class -->
```ts
class «User» {
  static count = 0;
  readonly name: string;
  #age: number;               // private when it runs, too

  constructor(name: string, age = 0) {
    this.name = name;
    this.#age = age;
    «User».count += 1;
  }

  get isAdult(): boolean {
    return this.#age >= 18;
  }
}

const user = new «User»("Ada", 36);
console.log(user.isAdult, «User».count);
```

### Share behaviour with an interface
<!-- tags: implements abstract extends override polymorphism | task: interface -->
```ts
interface «Notifier» {
  send(message: string): Promise<void>;
}

abstract class BaseNotifier implements «Notifier» {
  abstract send(message: string): Promise<void>;

  async sendAll(messages: string[]) {
    for (const message of messages) await this.send(message);
  }
}

class EmailNotifier extends BaseNotifier {
  override async send(message: string) {
    console.log("Email:", message);
  }
}

await new EmailNotifier().sendAll(["Hi", "Bye"]);
```

## Data and the web

### Call an API
`as T` trusts the server. Use Zod when you need to be sure.
<!-- tags: fetch http request json response generic promise | task: http-get -->
```ts
type «User» = { id: number; name: string };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

const users = await getJson<«User»[]>(
  "«https://api.example.com/users»",
);
console.log(users[0]?.name);
```

### Check data while the app runs
Types disappear when the code runs, so check data from outside. Needs `npm install zod`.
<!-- tags: zod schema validate parse infer runtime form | task: json -->
```ts
import { z } from "zod";

const «User» = z.object({
  name: z.string().min(1),
  email: z.email(),
  age: z.number().int().optional(),
});
type «User» = z.infer<typeof «User»>;

const text = '{"name":"Ada","email":"ada@example.com"}';
const result = «User».safeParse(JSON.parse(text));
if (result.success) console.log(result.data.email);
else console.error(result.error.issues);
```

### Listen for browser events
<!-- tags: dom addeventlistener mouse keyboard submit form data -->
```ts
const form = document.querySelector<HTMLFormElement>("«#signup»");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const email = data.get("«email»");
  if (typeof email === "string") console.log(email.trim());
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") console.log("Closed");
});
```

### Type a React component
<!-- tags: props children reactnode tsx component optional -->
```tsx
import type { ReactNode } from "react";

type «Card»Props = {
  title: string;
  tone?: "info" | "danger";
  onClose: () => void;
  children: ReactNode;
};

export function «Card»(props: «Card»Props) {
  const { title, tone = "info", onClose, children } = props;
  return (
    <section className={tone}>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </section>
  );
}
```

### Type React state and events
<!-- tags: usestate useref changeevent hook input tsx -->
```tsx
import { useRef, useState, type ChangeEvent } from "react";

type «User» = { id: number; name: string };

export function UserSearch() {
  const [user, setUser] = useState<«User» | null>(null);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setText(event.target.value);
    setUser({ id: 1, name: event.target.value });
  }

  return (
    <>
      <input ref={input} value={text} onChange={handleChange} />
      <button onClick={() => input.current?.focus()}>Edit</button>
      <p>{user?.name}</p>
    </>
  );
}
```

### Read an environment variable
<!-- tags: process.env config secret required | task: env -->
```ts
function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Set ${key} first`);
  return value;
}

export const config = {
  apiKey: required("«API_KEY»"),
  port: Number(process.env.PORT ?? 3000),
};
```

## Set up

### Start a project
Node 22.18 and newer run `.ts` files directly, but do not check the types.
<!-- tags: install tsc init npm compile watch run | task: new-project -->
```sh
npm init -y
npm install --save-dev typescript @types/node
npx tsc --init

npx tsc --noEmit        # check the types
npx tsc --watch         # build again after each change
node src/«app.ts»        # run a file
```

### Set the compiler options
This suits Node.js. With Vite, use `"module": "esnext"` and `"moduleResolution": "bundler"`.
<!-- tags: tsconfig.json strict target module config -->
```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "types": ["node"],
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
```

### Import and export types
<!-- tags: import type module esm verbatimmodulesyntax -->
```ts
// «user».ts
export type User = { name: string };
export const guest: User = { name: "Guest" };

// app.ts
import { guest, type User } from "./«user».js";
import type { IncomingMessage } from "node:http";
```

### Add types to a package that has none
Save it as a `.d.ts` file inside the folders your project includes.
<!-- tags: declare module d.ts untyped library definitions -->
```ts
// types/«untyped-lib».d.ts
declare module "«untyped-lib»" {
  export function start(port: number): void;
  export const version: string;
}
```

### Add a property to window
<!-- tags: declare global augment interface extend namespace -->
```ts
export {};   // makes this file a module

declare global {
  interface Window {
    «analytics»?: { track(event: string): void };
  }
}

window.«analytics»?.track("signup");
```
