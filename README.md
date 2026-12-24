# Code cheatsheet

Searchable cheatsheets for PHP, HTML, CSS, Python, Rust, Node.js, React, TypeScript, SQL, Bash, Go, Java and C#,
and for AWS, Azure, Google Cloud and Copilot Studio.
Find a snippet, change the names in it, and copy working code.

Use it at https://code-cheatsheet.mhaziq-ahamid.workers.dev, where you can also install it as an app that works offline.
Or open `index.html` in a browser. It is one file, works offline, and needs no install.

## What it does

- **Search** every sheet at once. Press `/`, type a task such as `read file` or `python sort`, and press `Enter` to copy the top result.
- **Change names before you copy.** Marked words in a snippet are yours to edit. Change one and it changes everywhere in that snippet.
- **Compare** shows the same task in every language that has it, side by side.
- **Scratchpad** collects snippets into a file you can edit, copy or download. HTML and CSS have a live preview.
- **Pin** the snippets you use most.

Pins and scratchpads are saved in your browser only.

| Key | In the search box |
| --- | --- |
| `/` or `Ctrl K` | Go to search |
| `↑` `↓` | Choose a snippet |
| `Enter` | Copy it |
| `Shift Enter` | Add it to the scratchpad |
| `Esc` | Clear the search |

## Edit the snippets

Each sheet is a Markdown file in `sheets/`. After a change, rebuild `index.html` (needs Node.js 20 or newer, no packages):

```sh
npm run build
```

Or run `npm run dev` and open http://localhost:4747. It rebuilds on every page load.

A snippet looks like this:

````md
## Files and data

### Read a file
An optional note, with `code` if you need it.
<!-- tags: open load contents | task: read-file -->
```php
$text = file_get_contents("«notes.txt»");
```
````

- `##` starts a section and `###` starts a snippet. Each snippet has one code block.
- `«name»` marks a word people can change.
- `tags` are extra search words.
- `task` is optional. It links the snippet to the same task in other languages. The names are in `src/tasks.json`.

The build stops with the file and line number if something is wrong.

## Publish

The published version is a PWA, served as static files by a Cloudflare Worker (`wrangler.jsonc`). `npm run build` puts it in
`dist/`: the same page plus `public/`, the tags in `src/pwa.html` and the service worker in `src/sw.js`.

- Every push to `main` runs `.github/workflows/deploy.yml`, which builds and deploys it. This needs the
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.
- By hand: `npm install` and `npx wrangler login` once, then `npm run deploy`.
- To try the installable version first, run `npm run preview` and open http://localhost:4748.

People who have the app get a new version the second time they open it. After changing `public/icon.svg`, run
`npm run icons`.

## Add a language

1. Copy a file in `sheets/` and change its header. `color` fills the sidebar, and `ink` is the text colour on top of it (`#ffffff` or a dark colour).
2. Set `lang` to the name used in the code blocks. For full syntax colours, add rules under that name in `src/highlight.js`. Without them, only strings and numbers are coloured.
3. If the language does not indent with two spaces, add it to `INDENT` in `src/app.js`. The scratchpad uses this for the Tab key.
4. Add the name to the first line of this file and to the description in `src/template.html`.
5. Run `npm run build`.
