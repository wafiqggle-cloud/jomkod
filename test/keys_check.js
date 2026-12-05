// Every UI string the app asks for exists in both languages, with the same {placeholders}.
const fs = require('fs'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src2/words.js', 'utf8') + ';this.T=T;', ctx);
const T = ctx.T, app = fs.readFileSync('src2/app.js', 'utf8'), shell = fs.readFileSync('src2/shell.html', 'utf8');
const keys = new Set([...app.matchAll(/\bt\('([a-zA-Z_]+)'\s*[,)]/g)].map(m => m[1]));
[...shell.matchAll(/data-t="([a-zA-Z_]+)"/g)].forEach(m => keys.add(m[1]));
for (const k of ['mat', 'fdn', 'dip', 'deg']) ['r_', 'why_', 'rc_', 'rl_', 'rcore_'].forEach(p => keys.add(p + k));
['Sequence', 'Selection', 'Repetition', 'Functions', 'Arrays', 'Strings', 'OOP'].forEach(x => keys.add('topic_' + x));
['Easy', 'Medium', 'Hard'].forEach(x => keys.add('lvl_' + x));
keys.add('r_all');
['conv', 'gates', 'truth', 'py', 'web', 'terms'].forEach(x => { keys.add(x + '_t'); keys.add(x + '_d'); });
['bin', 'oct', 'dec', 'hex'].forEach(x => keys.add(x));
const bad = [];
const ph = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
for (const k of keys) {
  if (!(k in T.bm)) bad.push('missing bm: ' + k);
  if (!(k in T.en)) bad.push('missing en: ' + k);
  if (k in T.bm && k in T.en && ph(T.bm[k]) !== ph(T.en[k])) bad.push(`placeholders differ: ${k} bm{${ph(T.bm[k])}} en{${ph(T.en[k])}}`);
}
const unused = Object.keys(T.en).filter(k => !keys.has(k));
for (const k of Object.keys(T.en)) if (!(k in T.bm)) bad.push('en-only key: ' + k);
for (const k of Object.keys(T.bm)) if (!(k in T.en)) bad.push('bm-only key: ' + k);
console.log(bad.length ? bad.join('\n') : `keys ok (${keys.size} used)`);
if (unused.length) console.log('unused:', unused.join(' '));
process.exit(bad.length ? 1 : 0);
