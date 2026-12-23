---
id: react
order: 7
color: "#61DAFB"
ink: "#1c1c1e"
name: React
version: 19
lang: jsx
file: App.jsx
aliases: react reactjs jsx hooks
---

## Start

### Create a project
<!-- tags: vite new setup install scaffold create | task: new-project -->
```sh
npm create vite@latest «my-app» -- --template react
cd «my-app»
npm install
npm run dev
```

### Put React on the page
<!-- tags: createroot render main entry strictmode -->
```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("«root»")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### Write a component
Names start with a capital letter. Data comes in through props.
<!-- tags: function props children default component | task: function -->
```jsx
function «Card»({ title, tone = "plain", children }) {
  return (
    <section className={`card ${tone}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <«Card» title="Hello">
      <p>Anything in here becomes children.</p>
    </«Card»>
  );
}
```

### JSX rules
<!-- tags: classname style fragment expression htmlfor attribute -->
```jsx
function «Demo»({ user }) {
  return (
    <>
      <p className="note">Hi {user.name.toUpperCase()}</p>
      <label htmlFor="age">Age</label>
      <input id="age" type="number" />
      <p style={{ color: "tomato", fontSize: 20 }}>Styled</p>
      {/* a comment */}
    </>
  );
}
```

## Show data

### Show something only sometimes
Watch out for `count && …`. When `count` is 0, it prints 0.
<!-- tags: conditional rendering ternary and hide | task: if -->
```jsx
function «Inbox»({ user, count }) {
  if (!user) return <p>Please log in</p>;

  return (
    <div>
      {count > 0 ? <p>{count} new</p> : <p>All read</p>}
      {count > 99 && <p>Time to clean up</p>}
    </div>
  );
}
```

### Show a list
Use an id from your data as the `key`, not the array index.
<!-- tags: map key loop render array items | task: loop -->
```jsx
function «UserList»({ users }) {
  if (users.length === 0) return <p>No users yet</p>;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Filter and sort a list
Work it out while rendering. It does not need its own state.
<!-- tags: search derived filter sort tosorted | task: map-filter -->
```jsx
import { useState } from "react";

function «Search»({ items }) {
  const [query, setQuery] = useState("");

  const shown = items
    .filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase()))
    .toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul>
        {shown.map((item) => <li key={item.id}>{item.name}</li>)}
      </ul>
    </>
  );
}
```

### Show raw HTML
React escapes text for you. Only use this with HTML you have cleaned.
<!-- tags: dangerouslysetinnerhtml xss escape security | task: escape-html -->
```jsx
import DOMPurify from "dompurify";

function «Article»({ html }) {
  const clean = DOMPurify.sanitize(html);
  return <div dangerouslySetInnerHTML={{ __html: clean }} />;
}
```

## State

### Remember a value
Pass a function when the new value depends on the old one.
<!-- tags: usestate counter update hook setstate | task: variables -->
```jsx
import { useState } from "react";

function «Counter»() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      Clicked {count} times
    </button>
  );
}
```

### Update an object in state
Make a new object. React does not notice changes to the old one.
<!-- tags: immutable spread nested usestate | task: dictionary -->
```jsx
const [«user», set«User»] = useState({
  name: "Ada",
  address: { city: "London" },
});

set«User»((u) => ({ ...u, name: "Grace" }));

set«User»((u) => ({
  ...u,
  address: { ...u.address, city: "Paris" },
}));
```

### Update an array in state
<!-- tags: immutable add remove change item usestate | task: list -->
```jsx
const [«items», setItems] = useState([]);

const add = (item) => setItems((all) => [...all, item]);

const remove = (id) =>
  setItems((all) => all.filter((item) => item.id !== id));

const toggle = (id) =>
  setItems((all) =>
    all.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item));
```

### Handle many kinds of update
<!-- tags: usereducer action dispatch redux -->
```jsx
import { useReducer } from "react";

function reducer(state, action) {
  switch (action.type) {
    case "added":
      return [...state, { id: action.id, name: action.name }];
    case "removed":
      return state.filter((item) => item.id !== action.id);
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function «Cart»() {
  const [items, dispatch] = useReducer(reducer, []);

  const add = () =>
    dispatch({
      type: "added", id: crypto.randomUUID(), name: "Tea",
    });

  return <button onClick={add}>Add ({items.length})</button>;
}
```

### Share data with every component
<!-- tags: context provider usecontext global theme props drilling -->
```jsx
import { createContext, useContext, useState } from "react";

const «Theme»Context = createContext(null);

export function «Theme»Provider({ children }) {
  const [theme, setTheme] = useState("light");
  return (
    <«Theme»Context value={{ theme, setTheme }}>
      {children}
    </«Theme»Context>
  );
}

export function use«Theme»() {
  const value = useContext(«Theme»Context);
  if (!value) throw new Error("«Theme»Provider is missing");
  return value;
}
```

### Share state between two components
Keep the state in their closest shared parent.
<!-- tags: lift state up parent child callback props -->
```jsx
function «Parent»() {
  const [email, setEmail] = useState("");
  return (
    <>
      <Field value={email} onChange={setEmail} />
      <Preview text={email} />
    </>
  );
}

function Field({ value, onChange }) {
  return (
    <input
      aria-label="Email"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
```

## Events and forms

### Handle events
Pass the function itself. `onClick={save()}` would run it at once.
<!-- tags: onclick onchange onsubmit keyboard preventdefault -->
```jsx
function «Toolbar»({ onRemove }) {
  const save = () => console.log("Saved");

  return (
    <div onKeyDown={(e) => e.key === "Escape" && onRemove(null)}>
      <button onClick={save}>Save</button>
      <button onClick={() => onRemove(42)}>Remove</button>
    </div>
  );
}
```

### Build a form
State follows every keystroke, so you can check as people type.
<!-- tags: controlled input submit validate onsubmit | task: form -->
```jsx
import { useState } from "react";

function «SignUp»({ onSave }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={submit}>
      <label>
        Name
        <input name="name" value={form.name} onChange={change} />
      </label>
      <label>
        Email
        <input name="email" type="email" required
               value={form.email} onChange={change} />
      </label>
      <button>Sign up</button>
    </form>
  );
}
```

### Build a form with an action
Handles the waiting state and the result for you.
<!-- tags: useactionstate pending server formdata submit react 19 -->
```jsx
import { useActionState } from "react";

async function save(previous, formData) {
  const res = await fetch("«/api/signup»", {
    method: "POST",
    body: formData,
  });
  return res.ok ? { ok: true } : { error: "Could not save" };
}

function «SignUp»() {
  const [state, action, pending] = useActionState(save, null);

  return (
    <form action={action}>
      <input name="email" type="email" aria-label="Email" required />
      <button disabled={pending}>
        {pending ? "Saving…" : "Sign up"}
      </button>
      {state?.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

### Upload a file
<!-- tags: file input formdata image preview | task: upload -->
```jsx
function «PhotoUpload»() {
  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const body = new FormData();
    body.append("«photo»", file);
    await fetch("/api/upload", { method: "POST", body });
  };

  return (
    <label>
      Photo
      <input type="file" accept="image/*" onChange={upload} />
    </label>
  );
}
```

## Effects and refs

### Load data
The flag ignores a slow reply that arrives after `id` has changed.
<!-- tags: fetch api useeffect loading error http | task: http-get -->
```jsx
import { useEffect, useState } from "react";

function «Profile»({ id }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setUser(null);
    setError(null);

    fetch(`«/api/users»/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => { if (!ignore) setUser(data); })
      .catch((err) => { if (!ignore) setError(err); });

    return () => { ignore = true; };
  }, [id]);

  if (error) return <p role="alert">Could not load the user</p>;
  if (!user) return <p>Loading…</p>;
  return <h1>{user.name}</h1>;
}
```

### Run code after rendering
Use it to sync with things outside React. Clean up what you start.
<!-- tags: useeffect cleanup dependency listener lifecycle mount -->
```jsx
useEffect(() => {
  const onResize = () => setWidth(window.innerWidth);
  window.addEventListener("«resize»", onResize);
  return () => window.removeEventListener("«resize»", onResize);
}, []);              // once, when it appears

useEffect(() => {
  document.title = title;
}, [title]);         // again whenever title changes
```

### Reach a page element
A ref also holds values that should not cause a redraw.
<!-- tags: useref dom focus scroll timer -->
```jsx
import { useRef } from "react";

function «SearchBox»() {
  const input = useRef(null);

  return (
    <>
      <input ref={input} aria-label="Search" />
      <button onClick={() => input.current.focus()}>
        Focus the box
      </button>
    </>
  );
}
```

### Open a modal
<!-- tags: dialog popup showmodal useref overlay | task: modal -->
```jsx
import { useEffect, useRef } from "react";

function «Modal»({ open, onClose, children }) {
  const box = useRef(null);

  useEffect(() => {
    if (open) box.current.showModal();
    else box.current.close();
  }, [open]);

  return (
    <dialog ref={box} onClose={onClose}>
      {children}
      <button onClick={onClose}>Close</button>
    </dialog>
  );
}
```

### Write your own hook
A hook is a function whose name starts with `use`.
<!-- tags: custom hook localstorage reuse persist -->
```jsx
import { useEffect, useState } from "react";

function use«Stored»(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved === null ? initial : JSON.parse(saved);
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

const [name, setName] = use«Stored»("name", "Ada");
```

## Speed and safety

### Skip repeated work
Measure first. The React Compiler can do this for you.
<!-- tags: usememo usecallback memo performance rerender cache -->
```jsx
import { memo, useCallback, useMemo } from "react";

const «Row» = memo(function «Row»({ item, onPick }) {
  return <li onClick={() => onPick(item.id)}>{item.name}</li>;
});

function List({ items, onSave }) {
  const sorted = useMemo(
    () => items.toSorted((a, b) => a.price - b.price),
    [items],
  );
  const pick = useCallback((id) => onSave(id), [onSave]);

  return sorted.map((item) => (
    <«Row» key={item.id} item={item} onPick={pick} />
  ));
}
```

### Load a component later
<!-- tags: lazy suspense code splitting dynamic import loading -->
```jsx
import { lazy, Suspense } from "react";

const «Chart» = lazy(() => import("./«Chart».jsx"));

function Dashboard() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <«Chart» />
    </Suspense>
  );
}
```

### Keep typing smooth
The slow list updates after the input, not with it. Wrap that list in `memo` for this to help.
<!-- tags: usetransition usedeferredvalue performance lag input -->
```jsx
import { useDeferredValue, useState } from "react";

function «Page»() {
  const [query, setQuery] = useState("");
  const slowQuery = useDeferredValue(query);

  return (
    <>
      <input
        aria-label="Filter"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <BigList query={slowQuery} />
    </>
  );
}
```

### Catch a crash in one part of the page
This still needs a class. It does not catch errors in event handlers.
<!-- tags: error boundary fallback componentdidcatch | task: errors -->
```jsx
import { Component } from "react";

class «ErrorBoundary» extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.failed) return <p>Something went wrong.</p>;
    return this.props.children;
  }
}
```

### Show a result before the server replies
Goes back to the real value if the request fails.
<!-- tags: useoptimistic instant like react 19 action -->
```jsx
import { useOptimistic } from "react";

function «LikeButton»({ likes, sendLike }) {
  const [shown, addLike] = useOptimistic(
    likes,
    (current) => current + 1,
  );

  const like = async () => {
    addLike();
    await sendLike();
  };

  return (
    <form action={like}>
      <button>{shown} likes</button>
    </form>
  );
}
```

## Pages and tests

### Add pages with a router
Needs `npm install react-router`.
<!-- tags: react-router route link navigate params url -->
```jsx
import {
  BrowserRouter, Link, Route, Routes, useParams,
} from "react-router";

function «User»Page() {
  const { id } = useParams();
  return <h1>User {id}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/users/1">First user</Link></nav>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/users/:id" element={<«User»Page />} />
        <Route path="*" element={<h1>Not found</h1>} />
      </Routes>
    </BrowserRouter>
  );
}
```

### Read an environment variable
Vite only exposes names that start with `VITE_`. Anyone can read them, so keep secrets out.
<!-- tags: vite env config import.meta | task: env -->
```jsx
const apiUrl = import.meta.env.VITE_«API_URL»;
const isDev = import.meta.env.DEV;
```

### Write a test
Needs `vitest`, `jsdom`, `@testing-library/react` and `@testing-library/user-event`.
<!-- tags: vitest testing library render screen click | task: test -->
```jsx
// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import «Counter» from "./«Counter».jsx";

test("counts clicks", async () => {
  render(<«Counter» />);
  const button = screen.getByRole("button");

  await userEvent.click(button);

  expect(button.textContent).toContain("1");
});
```
