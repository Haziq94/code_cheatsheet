---
id: html
order: 2
color: "#C93F17"
ink: "#ffffff"
name: HTML
version: Living Standard
lang: html
file: index.html
aliases: html html5 markup
---

## Page setup

### Start a page
<!-- tags: skeleton boilerplate doctype template head body | task: new-project -->
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>«Page title»</title>
  <link rel="stylesheet" href="«styles.css»">
</head>
<body>
  <main>
    <h1>«Page title»</h1>
  </main>
  <script type="module" src="«app.js»"></script>
</body>
</html>
```

### Describe the page for search and sharing
<!-- tags: meta seo open graph social og description canonical -->
```html
<title>«Page title»</title>
<meta name="description" content="«One sentence about this page.»">
<link rel="canonical" href="«https://example.com/page»">

<meta property="og:title" content="«Page title»">
<meta property="og:description" content="«One sentence about this page.»">
<meta property="og:image" content="https://example.com/share.png">
<meta name="twitter:card" content="summary_large_image">
```

### Icons and theme colour
<!-- tags: favicon apple touch icon browser color-scheme dark | task: dark-mode -->
```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="«#663399»">
<meta name="color-scheme" content="light dark">
```

### Load scripts
`defer` and `type="module"` wait for the page to be parsed. `async` runs as soon as it arrives.
<!-- tags: javascript js defer async module import -->
```html
<script src="«app.js»" defer></script>
<script type="module" src="«main.js»"></script>
<script src="https://example.com/analytics.js" async></script>
```

### Load fonts and files early
<!-- tags: preload preconnect performance speed fetchpriority -->
```html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
<link rel="preload" href="«/fonts/body.woff2»" as="font"
      type="font/woff2" crossorigin>
<img src="hero.jpg" alt="«Describe it»" fetchpriority="high">
```

## Structure

### Lay out a page with landmarks
Screen readers use these to jump around the page.
<!-- tags: semantic header nav main footer section article aside -->
```html
<header>
  <a href="/">«Site name»</a>
  <nav aria-label="Main">
    <a href="/" aria-current="page">Home</a>
    <a href="/about">About</a>
  </nav>
</header>

<main id="main">
  <article>
    <h1>«Article title»</h1>
    <section>
      <h2>First part</h2>
    </section>
  </article>
  <aside>Related links</aside>
</main>

<footer>© 2026 «Site name»</footer>
```

### Text elements
<!-- tags: paragraph bold italic code quote mark strong em br -->
```html
<p>
  <strong>Important</strong>, <em>stressed</em>,
  <mark>highlighted</mark>, <code>code()</code>,
  <kbd>Ctrl</kbd>, <del>old</del> <ins>new</ins>,
  H<sub>2</sub>O, x<sup>2</sup>
</p>

<blockquote cite="https://example.com">
  <p>«A quoted sentence.»</p>
</blockquote>
<hr>
```

### Lists
<!-- tags: ul ol li dl bullet numbered definition -->
```html
<ul>
  <li>«Bullet»</li>
</ul>

<ol start="3">
  <li>Numbered from three</li>
</ol>

<dl>
  <dt>«Term»</dt>
  <dd>Its meaning</dd>
</dl>
```

### Tables
<!-- tags: table row column thead tbody th td caption colspan -->
```html
<table>
  <caption>«Monthly sales»</caption>
  <thead>
    <tr>
      <th scope="col">Month</th>
      <th scope="col">Total</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">January</th>
      <td>120</td>
    </tr>
    <tr>
      <td colspan="2">Spans two columns</td>
    </tr>
  </tbody>
</table>
```

### Characters that need escaping
<!-- tags: entities symbols ampersand less than nbsp special | task: escape-html -->
```html
<p>&lt;div&gt; &amp; &quot;quotes&quot;</p>
<p>10&nbsp;km (never breaks), &copy; &euro; &rarr; &times;</p>
```

## Links and media

### Links
<!-- tags: anchor href target blank email phone download jump -->
```html
<a href="«/contact»">Contact us</a>
<a href="#«pricing»">Jump to pricing</a>
<a href="https://example.com" target="_blank" rel="noopener">
  Opens in a new tab
</a>
<a href="mailto:«hi@example.com»">Email us</a>
<a href="tel:+15550100">Call us</a>
<a href="/report.pdf" download>Download the report</a>
```

### Images
Set `width` and `height` so the page does not jump while loading.
<!-- tags: img picture alt lazy figure caption photo -->
```html
<img src="«photo.jpg»" alt="«What the photo shows»"
     width="800" height="600" loading="lazy">

<figure>
  <img src="chart.png" alt="«What the chart shows»">
  <figcaption>«Caption»</figcaption>
</figure>

<img src="divider.svg" alt="">   <!-- decoration only -->
```

### Responsive images
<!-- tags: srcset sizes picture webp avif mobile retina -->
```html
<img src="«photo»-800.jpg" alt="«What the photo shows»"
     srcset="«photo»-400.jpg 400w, «photo»-800.jpg 800w"
     sizes="(max-width: 600px) 100vw, 50vw">

<picture>
  <source srcset="«photo».avif" type="image/avif">
  <source srcset="«photo».webp" type="image/webp">
  <img src="«photo».jpg" alt="«What the photo shows»">
</picture>
```

### Video and audio
<!-- tags: mp4 player captions track autoplay sound -->
```html
<video controls width="640" poster="«poster.jpg»" preload="metadata">
  <source src="«video.mp4»" type="video/mp4">
  <track src="captions.vtt" kind="captions" srclang="en"
         label="English" default>
</video>

<video autoplay muted loop playsinline src="«video.mp4»"></video>

<audio controls src="sound.mp3"></audio>
```

### Embed another page
<!-- tags: iframe youtube map sandbox -->
```html
<iframe src="«https://example.com/widget»"
        title="«What is inside»"
        width="560" height="315"
        loading="lazy"
        sandbox="allow-scripts"
        allowfullscreen></iframe>
```

### Draw an inline SVG icon
<!-- tags: svg icon vector path -->
```html
<svg viewBox="0 0 24 24" width="24" height="24"
     fill="none" stroke="currentColor" stroke-width="2"
     aria-hidden="true">
  <path d="M5 12h14M13 6l6 6-6 6"/>
</svg>
```

## Forms

### Build a form
Every field needs a `label` tied to its `id`, and a `name` to be sent.
<!-- tags: input label submit button post action | task: form -->
```html
<form action="«/signup»" method="post">
  <label for="«email»">Email</label>
  <input id="«email»" name="«email»" type="email"
         autocomplete="email" required>

  <button type="submit">Sign up</button>
</form>
```

### Input types
The type picks the right phone keyboard and the built-in checks.
<!-- tags: text number date password email tel url range color search -->
```html
<input type="text" name="name" placeholder="Ada Lovelace">
<input type="password" name="pass" autocomplete="new-password">
<input type="number" name="qty" min="1" max="10" step="1">
<input type="tel" name="phone">
<input type="url" name="site">
<input type="date" name="day">
<input type="time" name="at">
<input type="range" name="volume" min="0" max="100">
<input type="color" name="shade" value="#663399">
<input type="search" name="q">
<input type="hidden" name="id" value="«42»">
```

### Checkboxes and radio buttons
<!-- tags: choice option fieldset legend checked group toggle -->
```html
<label>
  <input type="checkbox" name="«terms»" required>
  I agree to the terms
</label>

<fieldset>
  <legend>«Size»</legend>
  <label><input type="radio" name="«size»" value="s"> Small</label>
  <label><input type="radio" name="«size»" value="l" checked> Large</label>
</fieldset>
```

### Dropdowns, suggestions and long text
<!-- tags: select option optgroup datalist textarea autocomplete -->
```html
<label for="«country»">Country</label>
<select id="«country»" name="«country»" required>
  <option value="">Choose one</option>
  <option value="my">Malaysia</option>
  <option value="sg">Singapore</option>
</select>

<label for="fruit">Fruit</label>
<input id="fruit" name="fruit" list="fruits">
<datalist id="fruits">
  <option value="Apple"></option>
  <option value="Mango"></option>
</datalist>

<label for="note">Note</label>
<textarea id="note" name="note" rows="4" maxlength="500"></textarea>
```

### Validate without JavaScript
Also check on the server. Anyone can skip browser checks.
<!-- tags: required pattern minlength error message regex -->
```html
<label for="«code»">Code</label>
<input id="«code»" name="«code»" required
       minlength="3" maxlength="8"
       pattern="[A-Z]{2}[0-9]+"
       title="Two capital letters, then numbers"
       aria-describedby="«code»-help">
<small id="«code»-help">Example: AB123</small>
```

### Upload a file
The form needs `enctype`, or only the file name is sent.
<!-- tags: file input image multiple accept multipart | task: upload -->
```html
<form action="«/upload»" method="post" enctype="multipart/form-data">
  <label for="«photo»">Photo</label>
  <input id="«photo»" name="«photo»" type="file"
         accept="image/png, image/jpeg" multiple>
  <button type="submit">Upload</button>
</form>
```

### Button types
A button inside a form submits it unless you set `type="button"`.
<!-- tags: submit reset click disabled -->
```html
<button type="submit">Save</button>
<button type="button">Does not submit</button>
<button type="submit" formaction="/draft">Save draft</button>
<button type="button" disabled>Not available</button>
```

## Interactive

### Open a modal
`showModal()` traps focus and closes with Esc.
<!-- tags: dialog popup overlay window close | task: modal -->
```html
<button type="button" id="open">Open</button>

<dialog id="«confirm»" aria-labelledby="«confirm»-title">
  <h2 id="«confirm»-title">Delete this item?</h2>
  <form method="dialog">
    <button value="no">Cancel</button>
    <button value="yes">Delete</button>
  </form>
</dialog>

<script>
  const box = document.getElementById("«confirm»");
  document.getElementById("open").onclick = () => box.showModal();
  box.onclose = () => console.log(box.returnValue);
</script>
```

### Show and hide with details
Give several the same `name` and only one stays open.
<!-- tags: accordion summary collapse expand faq toggle -->
```html
<details name="«faq»">
  <summary>«How long does delivery take?»</summary>
  <p>Two to four days.</p>
</details>
<details name="«faq»">
  <summary>Can I return it?</summary>
  <p>Yes, within 30 days.</p>
</details>
```

### Pop up a menu without JavaScript
<!-- tags: popover tooltip dropdown menu popovertarget -->
```html
<button type="button" popovertarget="«menu»">Menu</button>

<div id="«menu»" popover>
  <a href="/settings">Settings</a>
  <a href="/logout">Log out</a>
</div>
```

### Show progress or a level
<!-- tags: progress meter bar loading percent -->
```html
<label for="up">Uploading</label>
<progress id="up" value="«60»" max="100">60%</progress>

<label for="disk">Disk used</label>
<meter id="disk" value="0.8" min="0" max="1"
       low="0.5" high="0.75" optimum="0.2">80%</meter>
```

### Attach data to an element
<!-- tags: data attribute dataset javascript custom -->
```html
<button type="button" data-user-id="«42»" id="follow">Follow</button>

<script>
  const btn = document.getElementById("follow");
  btn.addEventListener("click", () => {
    console.log(btn.dataset.userId);
  });
</script>
```

### Reuse markup with a template
<!-- tags: template clone repeat component javascript -->
```html
<ul id="list"></ul>

<template id="«row»">
  <li><strong></strong></li>
</template>

<script>
  const tpl = document.getElementById("«row»");
  for (const name of ["Ada", "Grace"]) {
    const node = tpl.content.cloneNode(true);
    node.querySelector("strong").textContent = name;
    document.getElementById("list").append(node);
  }
</script>
```

## Accessibility

### Skip link
Let keyboard users jump past the menu.
<!-- tags: a11y keyboard navigation -->
```html
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <nav aria-label="Main">…</nav>
  <main id="main" tabindex="-1">…</main>
</body>
```

### Name things for screen readers
Use a real element first. Add ARIA only when HTML has no match.
<!-- tags: aria label a11y icon button expanded live -->
```html
<button type="button" aria-label="«Close»">
  <svg aria-hidden="true" viewBox="0 0 24 24"></svg>
</button>

<button type="button" aria-expanded="false" aria-controls="«panel»">
  Filters
</button>
<div id="«panel»" hidden>…</div>

<p role="status">Saved</p>    <!-- read out politely -->
<p role="alert">Failed</p>    <!-- read out at once -->
```

### Show a field error
<!-- tags: aria-invalid message validation form a11y -->
```html
<label for="«email»">Email</label>
<input id="«email»" name="«email»" type="email"
       aria-invalid="true" aria-describedby="«email»-error">
<p id="«email»-error">Enter an address like ada@example.com</p>
```

### Dates and languages
<!-- tags: time datetime lang translate abbr -->
```html
<time datetime="«2026-12-24»">24 December</time>
<p>They said <span lang="fr">bonjour</span>.</p>
<abbr title="HyperText Markup Language">HTML</abbr>
<code translate="no">npm install</code>
```
