// BM must mirror EN block by block: same length, same type (or 0 = reuse), tables with consistent shapes.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const D = vm.runInNewContext(['src/data1.js', 'src/data2.js', 'src/data3.js', 'src/data4.js', 'src/data5.js', 'src/extra.js', 'src/routeqs.js', 'src2/bm1.js', 'src2/bm2.js', 'src2/bm3.js'].map(read).join('\n') + ';({EXTRA, RQ, MODULES, PRACTICE, GLOSSARY, COURSES, BM_MOD, BM_P, BM_GLOSS, BM_COURSE})', {});
const bad = [];
// every question needs a valid answer index, and extra questions need 4 options in both languages
for (const m of D.MODULES) m.lessons.forEach((l, i) => l.body.forEach(b => { if (b[0] === 'check' && !(b[1].a >= 0 && b[1].a < b[1].o.length)) bad.push(`${m.id}.${i + 1} check has no answer`); }));
for (const [r, set] of Object.entries(D.RQ)) for (const [k, qs] of Object.entries(set)) qs.forEach((x, j) => { const ob = x[5] || x[1]; if (x[1].length !== 4 || ob.length !== 4 || !(x[2] >= 0 && x[2] < 4) || !x[4] || !x[6] || !x[3] || new Set(x[1]).size !== 4 || !D.MODULES.find(m => m.id === +k.split('.')[0])?.lessons[+k.split('.')[1] - 1]) bad.push(`route ${r} ${k}#${j} malformed`); });
for (const [k, qs] of Object.entries(D.EXTRA)) qs.forEach((x, j) => { if (x[1].length !== 4 || x[5].length !== 4 || !(x[2] >= 0 && x[2] < 4) || !x[4] || !x[6]) bad.push(`extra ${k}#${j} malformed`); });
for (const m of D.MODULES) {
  const b = D.BM_MOD[m.id];
  if (!b) { bad.push(`module ${m.id} missing`); continue; }
  if (b.lessons.length !== m.lessons.length) bad.push(`module ${m.id} lesson count`);
  m.lessons.forEach((l, i) => {
    const bl = b.lessons[i];
    if (!bl) return;
    if (bl.body.length !== l.body.length) bad.push(`${m.id}.${i + 1} body length ${bl.body.length} vs ${l.body.length}`);
    l.body.forEach((blk, k) => {
      const x = bl.body[k];
      if (x === 0 || x === undefined) { if (!['code', 'fig', 'work', 'table'].includes(blk[0])) bad.push(`${m.id}.${i + 1}#${k} ${blk[0]} left untranslated`); return; }
      if (x[0] !== blk[0]) bad.push(`${m.id}.${i + 1}#${k} type ${x[0]} vs ${blk[0]}`);
      if (blk[0] === 'table') {
        if (x[1].length !== blk[1].length) bad.push(`${m.id}.${i + 1}#${k} table head size`);
        if (Array.isArray(x[2])) {
          if (x[2].length !== blk[2].length) bad.push(`${m.id}.${i + 1}#${k} table rows ${x[2].length} vs ${blk[2].length}`);
          if (Array.isArray(x[2][0]) && x[2].some(r => r.length !== blk[1].length)) bad.push(`${m.id}.${i + 1}#${k} table row width`);
        }
      }
      if (blk[0] === 'check' && x[1].o && x[1].o.length !== blk[1].o.length) bad.push(`${m.id}.${i + 1}#${k} check options`);
      if (['ul', 'ol'].includes(blk[0]) && x[1].length !== blk[1].length) bad.push(`${m.id}.${i + 1}#${k} list length ${x[1].length} vs ${blk[1].length}`);
    });
  });
  if (b.quiz.length !== m.quiz.length) bad.push(`module ${m.id} quiz count`);
  m.quiz.forEach((q, k) => { const x = b.quiz[k]; if (x && x.o && x.o.length !== q.o.length) bad.push(`quiz ${m.id}.${k} options`); });
}
D.PRACTICE.forEach(p => { if (!D.BM_P[p.id]) bad.push(`practice ${p.id}`); });
if (D.BM_GLOSS.length !== D.GLOSSARY.length) bad.push(`glossary ${D.BM_GLOSS.length} vs ${D.GLOSSARY.length}`);
D.COURSES.forEach(c => {
  if (!D.BM_COURSE.levels[c.level]) bad.push(`level ${c.level}`);
  for (const n of [c.next, c.gap]) if (n && !D.BM_COURSE.notes[n]) bad.push(`note: ${n.slice(0, 40)}`);
});
console.log(bad.length ? 'BM PROBLEMS:\n' + bad.join('\n') : 'BM mirrors EN: ok');
process.exit(bad.length ? 1 : 0);
