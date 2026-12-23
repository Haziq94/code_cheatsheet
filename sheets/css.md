---
id: css
order: 3
color: "#663399"
ink: "#ffffff"
name: CSS
version: Baseline 2024
lang: css
file: styles.css
aliases: css css3 style styles
---

## Basics

### Start with a small reset
<!-- tags: normalize box-sizing margin boilerplate base | task: new-project -->
```css
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font: 1rem/1.5 system-ui, sans-serif;
}

img, svg, video {
  display: block;
  max-width: 100%;
  height: auto;
}

button, input, select, textarea {
  font: inherit;
}
```

### Variables
<!-- tags: custom properties var root theme token | task: variables -->
```css
:root {
  --«brand»: #663399;
  --gap: 1rem;
}

.button {
  background: var(--«brand»);
  padding: var(--gap);
  color: var(--text, white);   /* white if --text is unset */
}
```

### Box model
<!-- tags: margin padding border width inline block logical -->
```css
.«card» {
  width: 100%;
  max-width: 40rem;
  margin-inline: auto;        /* left and right */
  padding: 1rem 1.5rem;       /* top/bottom, left/right */
  border: 1px solid #ddd;
  border-radius: 0.75rem;
  outline: 2px solid red;     /* takes no space */
}
```

### Units
<!-- tags: rem em px vh vw percent ch fr dvh -->
```css
.«demo» {
  font-size: 1.25rem;    /* relative to the root size */
  padding: 0.5em;        /* relative to this font size */
  max-width: 65ch;       /* about 65 characters */
  width: 50%;            /* of the parent */
  min-height: 100dvh;    /* visible screen height */
}
```

### Calculate sizes
<!-- tags: calc min max clamp fluid responsive -->
```css
.«panel» {
  width: calc(100% - 2rem);
  width: min(100% - 2rem, 70rem);
  padding: max(1rem, 3vw);
  font-size: clamp(1rem, 0.8rem + 1vw, 1.5rem);
}
```

## Selectors

### Select elements
<!-- tags: class id child descendant sibling attribute -->
```css
.«card» { }              /* class */
#header { }            /* id */
.«card» p { }            /* any p inside */
.«card» > p { }          /* direct children only */
h2 + p { }             /* p right after an h2 */
h2 ~ p { }             /* every later sibling p */
a[href^="https"] { }   /* attribute starts with */
input[type="email"] { }
```

### Select by position
<!-- tags: nth-child first last odd even zebra -->
```css
li:first-child { }
li:last-child { }
li:nth-child(odd) { }
li:nth-child(3n) { }          /* 3, 6, 9… */
li:nth-child(-n + 3) { }      /* the first three */
li:nth-child(2 of .«active») { }
p:only-child { }
```

### Select by state
<!-- tags: hover focus active disabled checked invalid pseudo -->
```css
a:hover { }
button:focus-visible { }
button:active { }
input:disabled { }
input:checked + label { }
input:user-invalid { }
form:focus-within { }
```

### Select a parent or a group
<!-- tags: has is where not parent specificity -->
```css
.«card»:has(img) { padding: 0; }
form:has(:user-invalid) button { opacity: 0.5; }

:is(h1, h2, h3) a { color: inherit; }
:where(ul, ol) { margin: 0; }     /* adds no specificity */
li:not(:last-child) { margin-bottom: 1rem; }
```

### Add content before or after
<!-- tags: pseudo element before after content marker selection placeholder -->
```css
.«link»::after {
  content: " →";
}

.icon::before {
  content: "";
  display: inline-block;
  width: 1em;
  height: 1em;
  background: currentColor;
}

li::marker { color: tomato; }
::selection { background: gold; }
input::placeholder { color: gray; }
```

### Nest rules
<!-- tags: nesting ampersand sass scss -->
```css
.«card» {
  padding: 1rem;

  &:hover { background: #f5f5f5; }
  &.active { border-color: green; }
  & h2 { margin: 0; }

  @media (width >= 40rem) {
    padding: 2rem;
  }
}
```

## Layout

### Centre anything
<!-- tags: center middle vertical horizontal align grid place-items | task: center -->
```css
.«parent» {
  display: grid;
  place-items: center;
  min-height: 100dvh;
}

.block {
  width: fit-content;
  margin-inline: auto;   /* sideways only */
}
```

### Flexbox row
<!-- tags: flex align justify gap wrap space-between -->
```css
.«row» {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;              /* up and down */
  justify-content: space-between;   /* along the row */
}

.«row» .grow { flex: 1; }           /* fill what is left */
.«row» .fixed { flex: 0 0 12rem; }
.«row» .push { margin-left: auto; }
```

### Flexbox column
Keeps the footer at the bottom of short pages.
<!-- tags: flex direction sticky footer vertical stack -->
```css
body {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

main { flex: 1; }
```

### Grid columns
<!-- tags: grid template fr repeat span area -->
```css
.«grid» {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.wide { grid-column: span 2; }
.full { grid-column: 1 / -1; }
```

### Responsive card grid
Fits as many columns as there is room for. No media query needed.
<!-- tags: auto-fit auto-fill minmax cards gallery -->
```css
.«cards» {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, «16rem»), 1fr)
  );
  gap: 1.5rem;
}
```

### Name grid areas
<!-- tags: template areas sidebar holy grail page layout -->
```css
.«page» {
  display: grid;
  grid-template:
    "head head" auto
    "side main" 1fr
    "foot foot" auto / 15rem minmax(0, 1fr);
}

.«page» > header { grid-area: head; }
.«page» > aside { grid-area: side; }
.«page» > main { grid-area: main; }
.«page» > footer { grid-area: foot; }
```

### Position an element
<!-- tags: absolute relative fixed sticky z-index inset overlay badge -->
```css
.«parent» { position: relative; }

.badge {
  position: absolute;   /* inside .parent */
  top: -0.5rem;
  right: -0.5rem;
}

.overlay {
  position: fixed;      /* on the screen */
  inset: 0;
  z-index: 10;
}
```

### Sticky header
<!-- tags: position scroll top navbar -->
```css
.«header» {
  position: sticky;
  top: 0;
  z-index: 1;
  background: white;
}

html { scroll-padding-top: 5rem; }   /* for #links */
```

### Keep a shape
<!-- tags: aspect-ratio object-fit image crop cover square -->
```css
.«thumb» {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  object-position: center top;
}
```

## Responsive

### Media queries
Write the phone layout first, then add to it for wider screens.
<!-- tags: breakpoint mobile tablet desktop width print -->
```css
.«nav» { display: none; }

@media (width >= 48rem) {
  .«nav» { display: flex; }
}

@media print {
  .«nav» { display: none; }
}
```

### Container queries
Respond to the space a component has, not the whole screen.
<!-- tags: container-type component responsive cqi -->
```css
.«card-wrap» {
  container-type: inline-size;
}

@container (width >= 30rem) {
  .card {
    display: grid;
    grid-template-columns: 10rem 1fr;
  }
}
```

### Dark mode
<!-- tags: prefers-color-scheme light-dark theme night | task: dark-mode -->
```css
:root {
  color-scheme: light dark;
  --bg: light-dark(#ffffff, #16181c);
  --text: light-dark(#1c1c1e, #ececec);
}

body {
  background: var(--bg);
  color: var(--text);
}

@media (prefers-color-scheme: dark) {
  .«logo» { filter: invert(1); }
}
```

### Respect reduced motion
<!-- tags: accessibility animation prefers a11y -->
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Text and colour

### Style text
<!-- tags: font typography size weight line-height letter spacing align -->
```css
.«title» {
  font-family: "Inter", system-ui, sans-serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  text-align: center;
  text-wrap: balance;
}
```

### Load a font
<!-- tags: font-face woff2 custom typeface webfont -->
```css
@font-face {
  font-family: "«Inter»";
  src: url("/fonts/«Inter».woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

body { font-family: "«Inter»", system-ui, sans-serif; }
```

### Cut off long text
<!-- tags: truncate ellipsis line-clamp overflow wrap break -->
```css
.«one-line» {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.three-lines {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.long-words { overflow-wrap: anywhere; }
```

### Colours
<!-- tags: hex rgb hsl oklch transparent color-mix alpha opacity -->
```css
.«box» {
  color: #663399;
  color: rgb(102 51 153);
  color: rgb(102 51 153 / 50%);
  color: hsl(270 50% 40%);
  color: oklch(0.44 0.16 304);
  background: color-mix(in oklab, #663399, white 80%);
  border-color: currentColor;
}
```

### Gradients
<!-- tags: linear radial conic background image -->
```css
.«hero» {
  background: linear-gradient(135deg, #f6d365, #fda085);
}

.spot {
  background: radial-gradient(circle at top, white, #ccc);
}

.photo {
  background:
    linear-gradient(transparent, rgb(0 0 0 / 60%)),
    url("«hero.jpg»") center / cover no-repeat;
}
```

### Shadows and blur
<!-- tags: box-shadow drop-shadow text-shadow backdrop filter glass -->
```css
.«card» {
  box-shadow:
    0 1px 2px rgb(0 0 0 / 10%),
    0 8px 24px rgb(0 0 0 / 12%);
}

.icon { filter: drop-shadow(0 2px 4px rgb(0 0 0 / 30%)); }
.glass { backdrop-filter: blur(12px); }
```

## Motion

### Transition on hover
<!-- tags: animate smooth ease duration transform scale -->
```css
.«button» {
  transition: background-color 150ms ease, translate 150ms ease;
}

.«button»:hover {
  background-color: #4b2673;
  translate: 0 -2px;
}
```

### Keyframe animation
<!-- tags: animate loop spinner loading rotate infinite -->
```css
@keyframes «spin» {
  to { rotate: 1turn; }
}

.loader {
  width: 2rem;
  aspect-ratio: 1;
  border: 3px solid #ddd;
  border-top-color: #333;
  border-radius: 50%;
  animation: «spin» 800ms linear infinite;
}
```

### Fade in when shown
Works when `display` changes from `none`, such as an opening dialog.
<!-- tags: starting-style allow-discrete enter dialog popover | task: modal -->
```css
dialog {
  opacity: 0;
  transition:
    opacity «200ms»,
    display «200ms» allow-discrete,
    overlay «200ms» allow-discrete;
}

dialog[open] {
  opacity: 1;

  @starting-style { opacity: 0; }
}

dialog::backdrop { background: rgb(0 0 0 / 50%); }
```

### Scroll smoothly and snap
<!-- tags: scroll-snap carousel slider smooth horizontal -->
```css
html { scroll-behavior: smooth; }

.«carousel» {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

.«carousel» > * {
  flex: 0 0 80%;
  scroll-snap-align: center;
}
```

## Ready-made parts

### Button
<!-- tags: component cta focus hover disabled -->
```css
.«button» {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 1.25rem;
  border: 0;
  border-radius: 0.5rem;
  background: #663399;
  color: white;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.«button»:hover { background: #4b2673; }
.«button»:focus-visible {
  outline: 3px solid #b18cd9;
  outline-offset: 2px;
}
.«button»:disabled { opacity: 0.5; cursor: not-allowed; }
```

### Form field
<!-- tags: input label component error focus | task: form -->
```css
.«field» {
  display: grid;
  gap: 0.375rem;
}

.«field» input {
  padding: 0.625rem 0.75rem;
  border: 1px solid #8a8a8a;
  border-radius: 0.5rem;
  font: inherit;
}

.«field» input:focus-visible {
  outline: 2px solid #663399;
  outline-offset: 1px;
}

.«field» input:user-invalid { border-color: #c62828; }
```

### Hide text but keep it for screen readers
<!-- tags: visually hidden sr-only accessibility a11y -->
```css
.«visually-hidden» {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

### Control which rule wins
Later layers beat earlier ones, whatever the selector.
<!-- tags: cascade layer specificity important override supports -->
```css
@layer reset, «components», utilities;

@layer «components» {
  .card { padding: 1rem; }
}

@layer utilities {
  .p-0 { padding: 0; }
}

@supports (display: grid) {
  .card { display: grid; }
}
```
