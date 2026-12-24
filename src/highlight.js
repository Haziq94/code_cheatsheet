// A small syntax highlighter. Each language is a list of [class, pattern] rules,
// tried in order at every position. Patterns must not contain capture groups.
//   c comment  s string  k keyword  n number  f function  t type or tag  a attribute or variable
const words = (list) => new RegExp(`(?<![\\w$»-])(?:${list.trim().split(/\s+/).join("|")})(?![\\w«-])`);

const NUMBER = /\b(?:0x[\da-f_]+|\d[\d_]*(?:\.\d+)?)(?:[a-z]\w*|%)?/i;
const CALL = /[A-Za-z_]\w*(?=\()/;
const TYPE = /\b[A-Z]\w*/;
const DECIMAL = /\b(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?)\w*/;   // with endings such as 10L and 9.99m
const SLASHES = /\/\/.*|\/\*[\s\S]*?\*\//;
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

// TypeScript adds its own keywords to the JavaScript rules.
const TS = JS.toSpliced(4, 0, ["k", words(`abstract any asserts bigint boolean declare enum implements
  infer interface is keyof namespace never number object override private protected public readonly
  satisfies string symbol type unique unknown`)]);

const withTags = (rules) => rules.toSpliced(4, 0,
  ["t", /(?<=<\/?)[A-Za-z][\w.]*/],
  ["a", /[A-Za-z][\w-]*(?==["{])/]);

const SQL_WORDS = `ADD ALL ALTER ANALYZE AND AS ASC BEGIN BETWEEN BY CASCADE CASE CHECK COLUMN COMMIT CONFLICT
  CONSTRAINT CREATE CROSS CURRENT CURRENT_DATE DATABASE DEFAULT DELETE DESC DISTINCT DO DROP ELSE END EXCEPT
  EXISTS EXPLAIN FALSE FILTER FIRST FOR FOREIGN FROM FULL FUNCTION GENERATED ALWAYS GRANT GROUP HAVING IDENTITY
  IF ILIKE IN INDEX INNER INSERT INTERSECT INTERVAL INTO IS JOIN KEY LANGUAGE LAST LEFT LIKE LIMIT LOGIN
  MATERIALIZED NOT NOTHING NULL NULLS OFFSET ON OR ORDER OUTER OVER PARTITION PRECEDING PRIMARY RECURSIVE
  REFERENCES REFRESH RENAME RETURN RETURNING RETURNS REVOKE RIGHT ROLE ROLLBACK ROW ROWS SCHEMA SELECT SET
  STABLE TABLE TABLES THEN TO TRUE TRUNCATE TYPE UNION UNIQUE UPDATE USAGE USING VALUES VIEW WHEN WHERE WITH`;

const RULES = {
  js: JS,
  jsx: withTags(JS),
  ts: TS,
  tsx: withTags(TS),
  json: [
    ["c", /\/\/.*/],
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
  go: [
    ["c", SLASHES],
    ["s", /`[^`]*`/],
    ["s", QUOTED],
    ["k", words(`break case chan const continue default defer else fallthrough false for func go goto if
      import interface iota map nil package range return select struct switch true type var any bool byte
      error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64`)],
    ["n", DECIMAL],
    ["f", CALL],
    ["t", TYPE],
  ],
  java: [
    ["c", SLASHES],
    ["s", /"""[\s\S]*?"""/],
    ["s", QUOTED],
    ["a", /@[A-Za-z]\w*/],
    ["k", words(`abstract assert boolean break byte case catch char class continue default do double else
      enum extends false final finally float for if implements import instanceof int interface long new
      null package permits private protected public record return sealed short static super switch
      synchronized this throw throws true try var void volatile when while yield`)],
    ["n", DECIMAL],
    ["f", CALL],
    ["t", TYPE],
  ],
  cs: [
    ["c", SLASHES],
    ["s", /\$*"""[\s\S]*?"""/],
    ["s", /\$?@"(?:""|[^"])*"|\$?"(?:\\.|\{[^{}\n]*\}|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/],
    ["a", /(?<=^\s*|\()\[[A-Z]\w*(?:\([^)\n]*\))?\]/],
    ["k", words(`abstract and args as async await base bool break byte case catch char class const continue
      decimal default do double else enum false finally float for foreach get if in init int interface
      internal is long namespace new not null object or out override params private protected public
      readonly record ref required return sealed set static string struct switch this throw true try
      typeof using var virtual void when where while with yield`)],
    ["n", DECIMAL],
    ["f", CALL],
    ["t", TYPE],
  ],
  sql: [
    ["c", /--.*|\/\*[\s\S]*?\*\//],
    ["s", /'(?:''|[^'])*'/],
    ["k", words(`${SQL_WORDS} ${SQL_WORDS.toLowerCase()}`)],
    ["t", words(`bigint boolean date integer jsonb numeric smallint text timestamptz varchar`)],
    ["n", NUMBER],
    ["f", CALL],
  ],
  bash: [
    ["s", /(?<=<<'?EOF'?.*\n)[\s\S]*?\n(?=EOF$)/],
    ["c", /(?<=^|\s)#.*/],
    ["s", /"(?:\\.|\$\([^()]*\)|[^"\\])*"|'[^']*'/],
    ["a", /\$(?:\{[^}]*\}|\w+|[@#?$!*])/],
    ["a", /(?<=\s)--?[A-Za-z][\w-]*/],
    ["k", words(`break case continue declare do done elif else esac exit export fi for function if in local
      readonly return select set shift then trap unset until while`)],
    ["f", /(?<=^\s*|(?:[|;&!]|(?<!\()\()\s*|\b(?:do|then|else|if|while|until)\s+)[A-Za-z_.][\w.\/-]*(?=\s|$|\(\))/],
    ["n", /(?<![\w.-])\d[\d.]*\b/],
  ],
  yaml: [
    ["c", /(?<=^|\s)#.*/],
    ["s", QUOTED],
    ["a", /[\w$.\/-]+(?=:(?:\s|$))/],
    ["k", words("true false null")],
    ["k", /(?<=^\s*(?:- )?)- |(?<=\s)[|>]-?$/],
    ["n", /(?<![\w./-])\d[\d.]*(?![\w./-])/],
  ],
  powerfx: [
    ["c", SLASHES],
    ["s", /\$?"(?:""|[^"])*"/],
    ["t", /\b(?:Topic|Global|System|Env)(?=\.)/],
    ["k", words("true false in exactin ThisRecord")],
    ["n", NUMBER],
    ["f", CALL],
    ["a", /[A-Za-z_]\w*(?=:)/],
  ],
  kql: [
    ["c", SLASHES],
    ["s", QUOTED],
    ["k", words(`and asc between by contains count desc distinct extend has in join kind let limit on or order
      project render sort summarize take top union where`)],
    ["n", NUMBER],
    ["f", CALL],
  ],
  bicep: [
    ["c", SLASHES],
    ["s", QUOTED],
    ["a", /@\w+/],
    ["k", words(`array bool existing false for if import in int metadata module null object output param resource
      string targetScope true type using var`)],
    ["n", NUMBER],
    ["f", CALL],
    ["a", /[A-Za-z_]\w*(?=:)/],
  ],
  hcl: [
    ["c", /#.*/],
    ["s", QUOTED],
    ["k", words("data false for locals module null output provider resource terraform true variable")],
    ["a", /[A-Za-z_]\w*(?=\s*=)/],
    ["n", NUMBER],
  ],
  markdown: [
    ["k", /^#+ .*|^---$/],
    ["a", /^\w+(?=: )/],
    ["n", /^\s*(?:-|\d+\.)(?= )/],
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
