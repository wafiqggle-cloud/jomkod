// Loads the data files and writes every runnable code sample as a test case.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = ['data1.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const D = vm.runInNewContext(src + '\n;({MODULES, PRACTICE, GLOSSARY, COURSES, SOURCES})', {});
const cases = [];
for (const m of D.MODULES) m.lessons.forEach((l, li) => l.body.forEach((b, bi) => {
  if (b[0] !== 'code' || !b[2] || !b[2].run) return;
  for (const lang of ['cpp', 'java', 'py']) if (b[1][lang])
    cases.push({id: `lesson ${m.id}.${li + 1} block ${bi}`, lang, code: b[1][lang], run: typeof b[2].run === 'string' ? b[2].run : b[2].run[lang]});
}));
for (const p of D.PRACTICE) for (const lang of ['cpp', 'java', 'py']) cases.push({id: p.id, lang, code: p.code[lang], run: p.run});
const lessons = D.MODULES.reduce((n, m) => n + m.lessons.length, 0);
const quiz = D.MODULES.reduce((n, m) => n + m.quiz.length, 0);
// sanity checks on the data itself
const bad = [];
D.MODULES.forEach(m => m.quiz.forEach((q, i) => { if (!(q.a >= 0 && q.a < q.o.length)) bad.push(`quiz m${m.id} q${i}`); }));
D.MODULES.forEach(m => m.lessons.forEach(l => l.body.forEach(b => { if (b[0] === 'check' && !(b[1].a >= 0 && b[1].a < b[1].o.length)) bad.push(`check in ${l.title}`); })));
D.COURSES.forEach(c => c.prep.forEach(p => { if (!D.MODULES.find(m => m.id === p)) bad.push(`course ${c.code} prep ${p}`); }));
fs.writeFileSync(process.argv[2], JSON.stringify({cases}));
console.log(`modules ${D.MODULES.length}, lessons ${lessons}, quiz questions ${quiz}, practice ${D.PRACTICE.length}, glossary ${D.GLOSSARY.length}, courses ${D.COURSES.length}, code cases ${cases.length}`);
if (bad.length) { console.log('DATA PROBLEMS:', bad); process.exit(1); }
