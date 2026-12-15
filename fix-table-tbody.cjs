// Usage: node fix-table-tbody.cjs [folder]   (default: src)
// Wraps rows of <table> in <tbody> when <tr> is a direct child. Backs up each changed file as *.bak
const fs = require("fs");
const path = require("path");

const OPEN = /<table\b[^>]*>/gi;
const TOK = /<table\b[^>]*>|<\/table>/gi;

function fix(src) {
  // returns [newSrc, changedCount]
  let changed = 0;
  function proc(s) {
    let out = "", i = 0;
    TOK.lastIndex = 0;
    let depth = 0, start = -1, openEnd = -1, m;
    const re = new RegExp(TOK.source, "gi");
    while ((m = re.exec(s))) {
      if (m[0][1] !== "/") {
        if (depth === 0) { start = m.index; openEnd = m.index + m[0].length; }
        depth++;
      } else {
        depth--;
        if (depth === 0) {
          const inner = s.slice(openEnd, m.index);
          let body = proc(inner); // handle nested tables first
          const masked = body.replace(/<table\b[\s\S]*?<\/table>/gi, "");
          const direct = /<tr\b/i.test(masked) && !/<(tbody|thead|tfoot)\b/i.test(masked);
          if (direct) { body = "<tbody>" + body + "</tbody>"; changed++; }
          out += s.slice(i, openEnd) + body;
          i = m.index;
        }
      }
    }
    return out + s.slice(i);
  }
  return [proc(src), changed];
}

function walk(d, cb) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") walk(p, cb); }
    else if (p.endsWith(".vue")) cb(p);
  }
}

const root = process.argv[2] || "src";
let files = 0, tables = 0;
walk(root, (p) => {
  const src = fs.readFileSync(p, "utf8");
  if (!/<table\b/i.test(src)) return;
  const [res, n] = fix(src);
  if (n) {
    fs.writeFileSync(p + ".bak", src);
    fs.writeFileSync(p, res);
    files++; tables += n;
    console.log(`fixed ${n} table(s): ${p}`);
  }
});
console.log(`Done: ${tables} table(s) in ${files} file(s). Backups saved as *.bak`);
