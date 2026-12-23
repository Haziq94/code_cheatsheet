// A small syntax highlighter. Each language is a list of [class, pattern] rules,
// tried in order at every position. Patterns must not contain capture groups.
//   c comment  s string  k keyword  n number  f function  t type or tag  a attribute or variable
const words = (list) => new RegExp(`(?<![\\w$-])(?:${list.trim().split(/\s+/).join("|")})(?![\\w-])`);

const NUMBER = /\b(?:0x[\da-f_]+|\d[\d_]*(?:\.\d+)?)(?:[a-z]\w*|%)?/i;
const CALL = /[A-Za-z_]\w*(?=\()/;
const TYPE = /\b[A-Z]\w*/;
const QUOTED = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/;

const JS = [
  ["c", /\/\/.*|\/\*[\s\S]*?\*\//],
  ["s", /`(?:\\.|[^`\\])*`/],
  ["s", QUOTED],
  ["s", /(?<=[(=,:]\s*|^)\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/],
  ["k", words(`as async await break case catch class const continue default delete do else export
    extends false finally for from function get if import in instanceof let new null of return static
    super switch this throw true try typeof undefined var void while yield`)],
  ["n", NUMBER],
  ["f", CALL],
  ["t", TYPE],
];

const RULES = {
  js: JS,
  jsx: [
    ...JS.slice(0, 4),
    ["t", /(?<=<\/?)[A-Za-z][\w.]*/],
    ["a", /[A-Za-z][\w-]*(?==["{])/],
    ...JS.slice(4),
  ],
  json: [
    ["a", /"(?:\\.|[^"\\\n])*"(?=\s*:)/],
    ["s", QUOTED],
    ["k", words("true false null")],
    ["n", NUMBER],
  ],
  html: [
    ["c", /<!--[\s\S]*?-->/],
    ["js", /(?<=<script>)[\s\S]*?(?=<\/script>)/],
    ["k", /<!doctype[^>]*>/i],
    ["t", /(?<=<\/?)[A-Za-z][\w-]*/],
    ["s", /(?<==)"[^"]*"/],
    ["a", /[A-Za-z][\w:-]*(?==")/],
    ["n", /&[#\w]+;/],
  ],
  css: [
    ["c", /\/\*[\s\S]*?\*\//],
    ["s", QUOTED],
    ["k", /@[\w-]+|!important/],
    ["n", /#[\da-f]{3,8}\b(?![^;{}]*\{)/i],
    ["a", /--[\w-]*|[\w-]+(?=\s*:\s[^{}]*[;,])/],
    ["f", /[\w-]+(?=\()/],
    ["t", /::?[\w-]+|[.#][A-Za-z][\w-]*/],
    ["n", /-?\b\d*\.?\d+(?:[a-z]+|%)?/i],
  ],
  php: [
    ["k", /<\?(?:php|=)|\?>/],
    ["c", /\/\/.*|#(?!\[).*|\/\*[\s\S]*?\*\//],
    ["s", QUOTED],
    ["a", /\$\w*/],
    ["k", words(`abstract as break case catch class const continue declare default do echo else elseif
      endforeach enum exit extends false final finally fn for foreach function if implements instanceof
      interface match namespace new null private protected public readonly return static switch throw
      trait true try use while yield bool int float string array void`)],
    ["n", NUMBER],
    ["f", CALL],
    ["t", TYPE],
  ],
  python: [
    ["c", /#.*/],
    ["s", /[rbf]?"""[\s\S]*?"""/],
    ["s", /[rbf]{0,2}(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/],
    ["a", /@[\w.]*/],
    ["k", words(`and as assert async await break case class continue def del elif else except False
      finally for from global if import in is lambda match None nonlocal not or pass raise return
      self True try while with yield`)],
    ["n", NUMBER],
    ["f", CALL],
    ["t", TYPE],
  ],
  rust: [
    ["c", /\/\/.*|\/\*[\s\S]*?\*\//],
    ["s", /r#"[\s\S]*?"#|r?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\\n])'|'«[^»]*»'/],
    ["a", /#!?\[[^\n]*\]|'[a-z_]\w*/],
    ["k", words(`as async await break const continue crate dyn else enum extern false fn for if impl in
      let loop match mod move mut pub ref return self Self static struct super trait true type unsafe
      use where while bool char str u8 u16 u32 u64 usize i8 i16 i32 i64 isize f32 f64`)],
    ["n", /\b\d[\d_]*(?:\.\d+)?(?:[iuf]\d+|usize)?/],
    ["f", /[a-z_]\w*!|[a-z_]\w*(?=\()/],
    ["t", TYPE],
  ],
  sh: [
    ["c", /#.*/],
    ["s", QUOTED],
    ["a", /(?<=\s)--?[A-Za-z][\w-]*/],
    ["k", /^[\w.]+/],
  ],
};

const COMPILED = {};
function compile(lang) {
  // Placeholders come first so a rule never matches part of one.
  const rules = [["", /«[^»]*»/], ...(RULES[lang] ?? [["s", QUOTED], ["n", NUMBER]])];
  return {
    names: rules.map(([name]) => name),
    // The "i" flag is dropped when joining, so rules that need it list both cases.
    pattern: new RegExp(rules.map(([, re]) =>
      `(${re.flags.includes("i") ? re.source.replace(/a-f/g, "a-fA-F") : re.source})`).join("|"), "gm"),
  };
}

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function highlight(code, lang) {
  const { names, pattern } = (COMPILED[lang] ??= compile(lang));
  let html = "";
  let last = 0;
  for (const m of code.matchAll(pattern)) {
    if (!m[0]) continue;
    html += escapeHtml(code.slice(last, m.index));
    const name = names[m.slice(1).findIndex((group) => group !== undefined)];
    if (RULES[name]) html += highlight(m[0], name);
    else html += name ? `<i class="${name}">${escapeHtml(m[0])}</i>` : escapeHtml(m[0]);
    last = m.index + m[0].length;
  }
  return html + escapeHtml(code.slice(last));
}
