{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const strip = s => String(s).replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* ---------- progress: this browser only ---------- */
const KEY = 'siapcs-v1';
const S = {lang: 'cpp', route: '', done: {}, quiz: {}, solved: {}, last: '', pf: 'All', py: null};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked: progress lasts for this visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

const LANG = {cpp: 'C++', java: 'Java', py: 'Python', pseudo: 'Pseudocode', html: 'HTML', css: 'CSS'};
const ROUTES = {
  mat: {name: 'Matriculation', lang: 'java', core: [1, 2, 3, 4, 5, 6, 7, 9], why: 'SC025 teaches programming in Java.'},
  fdn: {name: 'Foundation', lang: 'py', core: [1, 2, 3, 4, 5, 6, 7, 10], why: 'Many foundation programmes start with Python.'},
  dip: {name: 'Diploma', lang: 'cpp', core: [1, 2, 3, 4, 5, 6, 7, 8, 10], why: "UiTM's CSC128 uses C++; UniKL's diploma adds Java."},
  deg: {name: 'Degree year 1', lang: 'cpp', core: [1, 2, 3, 4, 5, 6, 7, 8, 9], why: 'UTM starts with C++ and UM with Java.'},
};
const MOD = id => MODULES.find(m => m.id === id);
const lid = (m, i) => m + '-' + i;
const doneIn = m => m.lessons.filter((l, i) => S.done[lid(m.id, i + 1)]).length;
const passed = id => S.quiz[id] && S.quiz[id].best >= 3;
const TOTAL = MODULES.reduce((n, m) => n + m.lessons.length, 0);

/* ---------- syntax highlighting, one line at a time ---------- */
const WORDS = {
  cpp: ['if else for while do switch case break continue return default class public private protected struct const using namespace true false this new delete', 'int double float char bool string void long short unsigned auto', 'cout cin endl getline setw setprecision fixed tolower toupper pow sqrt'],
  java: ['if else for while do switch case break continue return default class public private protected static final new this true false null import extends', 'int double float char boolean long short byte void String Scanner', 'System out println print printf nextInt nextDouble nextLine next length charAt equals toLowerCase toCharArray indexOf Math'],
  py: ['if elif else for while break continue return def class import from in not and or is True False None match case pass lambda', 'int float str bool list dict', 'print input range len ord chr sum max min map self'],
  pseudo: ['START END BEGIN READ GET INPUT DISPLAY PRINT SET CALCULATE IF THEN ELSE ENDIF WHILE ENDWHILE FOR TO ENDFOR REPEAT UNTIL DO AND OR NOT', '', ''],
};
const SETS = {};
for (const l in WORDS) SETS[l] = WORDS[l].map(w => new Set(w.split(' ')));
const C_RX = /(\/\/.*)|(#\s*\w+.*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
const HL = {
  cpp: [C_RX, ['c', 'p', 's', 'n', 'w']],
  java: [C_RX, ['c', 'p', 's', 'n', 'w']],
  py: [/(#.*)|([fF]?"(?:\\.|[^"\\])*"|[fF]?'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g, ['c', 's', 'n', 'w']],
  pseudo: [/("[^"]*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g, ['s', 'n', 'w']],
  html: [/(<!--.*?-->)|(<\/?[a-zA-Z][\w-]*|\/?>)|("[^"]*")|([a-zA-Z-]+(?==))/g, ['c', 'k', 's', 't']],
  css: [/(\/\*.*?\*\/)|("[^"]*")|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|em|rem|%)?)|([a-z-]+(?=\s*:))/g, ['c', 's', 'n', 't']],
};
function hlLine(line, lang) {
  const [rx, cls] = HL[lang] || HL.pseudo;
  const sets = SETS[lang];
  let out = '', last = 0, m;
  rx.lastIndex = 0;
  while ((m = rx.exec(line))) {
    out += esc(line.slice(last, m.index));
    let c = cls[m.slice(1).findIndex(g => g !== undefined)];
    if (c === 'w') c = !sets ? '' : sets[0].has(m[0]) ? 'k' : sets[1].has(m[0]) ? 't' : sets[2].has(m[0]) ? 'f' : '';
    out += c ? `<span class="${c}">${esc(m[0])}</span>` : esc(m[0]);
    last = rx.lastIndex;
  }
  return out + esc(line.slice(last));
}
const hl = (code, lang) => code.split('\n').map(l => `<span class="ln">${hlLine(l, lang) || ' '}</span>`).join('');

/* ---------- code blocks ---------- */
let cbn = 0;
const CBM = new Map();
const runOf = (opt, l) => !opt.run ? '' : typeof opt.run === 'string' ? opt.run : opt.run[l] || '';
const stdinOf = run => [...run.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1]).join('\n');
const runHTML = run => esc(run).replace(/\[\[(.*?)\]\]/g, '<span class="in">$1</span>');
function codeBlock(code, opt = {}) { CBM.set(++cbn, {code, opt}); return `<div class="cb" data-cb="${cbn}"></div>`; }
const langIn = code => code[S.lang] !== undefined ? S.lang : Object.keys(code)[0];
function fillCB(el) {
  const d = CBM.get(+el.dataset.cb);
  if (!d) return;
  const keys = Object.keys(d.code), l = langIn(d.code), run = runOf(d.opt, l);
  const tabs = keys.length > 1 ? keys.map(k => `<button class="lt" data-l="${k}" aria-pressed="${k === l}">${LANG[k]}</button>`).join('') : `<span class="lt on">${LANG[l]}</span>`;
  const pyBtns = l === 'py' && !d.opt.frag ? '<button class="mini" data-act="run">Run</button><button class="mini" data-act="open">Edit</button>' : '';
  el.innerHTML = `<div class="cbh">${tabs}<span class="sp"></span>${pyBtns}<button class="mini" data-act="copy">Copy</button></div><pre class="code" tabindex="0" aria-label="${LANG[l]} code"><code>${hl(d.code[l], l)}</code></pre>${run && !d.opt.hideRun ? `<div class="con"><span class="lab">Sample run</span>${runHTML(run)}</div>` : ''}<div class="con live" hidden></div>`;
}
async function copyCode(cb, btn) {
  const d = CBM.get(+cb.dataset.cb);
  try { await navigator.clipboard.writeText(d.code[langIn(d.code)]); btn.textContent = 'Copied'; }
  catch (e) {
    const r = document.createRange(); r.selectNodeContents($('pre code', cb));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    btn.textContent = 'Selected, now copy';
  }
  setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
}

/* ---------- lesson content blocks ---------- */
function table(head, rows) {
  const long = head.length > 2 && rows.some(r => r.some(c => strip(c).length > 28));
  return `<div class="tw"><table${long ? ' class="stack"' : ''}><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(strip(head[i]))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const qCard = (q, label) => `<div class="qcard" data-a="${q.a}">${label ? `<span class="qlab">${label}</span>` : ''}<p class="qq">${esc(q.q)}</p>${q.qc ? `<pre class="qc">${esc(q.qc)}</pre>` : ''}<div class="opts">${q.o.map((o, i) => `<button class="opt${q.m ? ' mono' : ''}" data-i="${i}" data-k="${'ABCD'[i]}"><span>${esc(o)}</span></button>`).join('')}</div><p class="why" role="status" hidden>${esc(q.why)}</p></div>`;
function blocks(body) {
  return body.map(([t, a, c]) => {
    if (t === 'p') return `<p>${a}</p>`;
    if (t === 'h') return `<h3>${a}</h3>`;
    if (t === 'ul' || t === 'ol') return `<${t}>${a.map(x => `<li>${x}</li>`).join('')}</${t}>`;
    if (t === 'table') return table(a, c);
    if (t === 'code') return codeBlock(a, c || {});
    if (t === 'work') return `<pre class="work">${esc(a)}</pre>`;
    if (t === 'tip') return `<aside class="tip"><span class="lab">Exam tip</span>${a}</aside>`;
    if (t === 'rem') return `<aside class="tip rem"><span class="lab">Remember</span>${a}</aside>`;
    if (t === 'fig') return `<div class="fig" data-fig="${a}"></div>`;
    if (t === 'check') return `<div class="check">${qCard(a, 'Check yourself')}</div>`;
    return '';
  }).join('');
}
function put(el, html, ctx) {
  $$('.cb', el).forEach(c => CBM.delete(+c.dataset.cb));
  el.innerHTML = html;
  $$('.cb', el).forEach(fillCB);
  mountFigs(el, ctx);
}
function mountFigs(root, ctx) {
  $$('.fig[data-fig]', root).forEach(el => { if (!el.dataset.on) { el.dataset.on = '1'; FIG[el.dataset.fig](el, ctx); } });
}
function answer(btn) {
  const card = btn.closest('.qcard');
  if (card.dataset.done) return;
  const a = +card.dataset.a, i = +btn.dataset.i, ok = a === i;
  card.dataset.done = '1';
  card.dataset.ok = ok ? '1' : '0';
  $$('.opt', card).forEach((o, j) => { o.disabled = true; if (j === a) o.classList.add('right'); else if (j === i) o.classList.add('wrong'); });
  const why = $('.why', card);
  why.innerHTML = `<b class="${ok ? '' : 'no'}">${ok ? 'Correct.' : 'Not quite.'}</b> ${why.innerHTML}`;
  why.hidden = false;
  if (card.closest('#v-quiz')) quizProgress();
}

/* ---------- figures ---------- */
const GATES = {AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b)};
const EXPR = {AND: 'A·B', OR: 'A + B', NOT: "A'", NAND: "(A·B)'", NOR: "(A + B)'", XOR: 'A ⊕ B', XNOR: "(A ⊕ B)'"};
function gateSVG(g, a, b, x) {
  const one = g === 'NOT';
  const base = g.replace(/^N(?=AND|OR)/, '').replace(/^XN/, 'X');
  const bubble = one || /^N|XNOR/.test(g);
  const shape = {AND: 'M80,20 H120 A40,40 0 0 1 120,100 H80 Z', OR: 'M76,20 Q96,60 76,100 Q130,100 160,60 Q130,20 76,20 Z', XOR: 'M76,20 Q96,60 76,100 Q130,100 160,60 Q130,20 76,20 Z', NOT: 'M80,25 L150,60 L80,95 Z'}[base];
  const tip = one ? 150 : 160, out = bubble ? tip + 12 : tip;
  const inX = {AND: 80, NOT: 80, OR: 84, XOR: 72}[base];
  const w = v => (v ? 'w1' : 'w0');
  const ins = one ? `<path class="${w(a)}" d="M22,60 H${inX}"/><text x="6" y="60">A</text>`
    : `<path class="${w(a)}" d="M22,40 H${inX}"/><path class="${w(b)}" d="M22,80 H${inX}"/><text x="6" y="40">A</text><text x="6" y="80">B</text>`;
  return `<svg viewBox="0 0 262 120" role="img" aria-label="${g} gate, output ${x}">${ins}<path class="${w(x)}" d="M${out},60 H216"/>${base === 'XOR' ? '<path class="body" style="fill:none" d="M64,20 Q84,60 64,100"/>' : ''}<path class="body" d="${shape}"/>${bubble ? `<circle class="body" cx="${tip + 6}" cy="60" r="6"/>` : ''}<circle class="lamp${x}" cx="231" cy="60" r="14"/><text x="250" y="60">X</text></svg>`;
}
function parseBase(raw, base) {
  const v = raw.trim().toUpperCase().replace(/[\s_]/g, '');
  if (!v) return {err: 'Type a number to convert.'};
  const digits = '0123456789ABCDEF'.slice(0, base);
  const bad = [...v].find(ch => !digits.includes(ch));
  if (bad) return {err: `"${bad}" is not a base-${base} digit. Use ${base === 16 ? '0–9 and A–F' : '0–' + (base - 1)}.`};
  let n = 0n;
  for (const ch of v) n = n * BigInt(base) + BigInt(digits.indexOf(ch));
  return {n, v};
}
const SUB = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const SUP = s => String(s).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
function working(v, base, n) {
  const lines = [];
  if (base === 10) {
    if (n === 0n) return '0 is 0 in every base.';
    if (n > 2n ** 40n) return 'This number is too long to show every step.';
    const W = String(n).length;
    for (let q = n; q > 0n; q /= 2n) lines.push(`${String(q).padStart(W)} ÷ 2 = ${String(q / 2n).padStart(W)}  remainder ${q % 2n}`);
    lines.push('', `Read the remainders from the bottom up: ${n}${SUB(10)} = ${n.toString(2)}${SUB(2)}`);
  } else {
    const ds = [...(v.replace(/^0+(?=.)/, ''))];
    if (ds.length > 16) return 'This number is too long to show every step.';
    const k = ds.length - 1, pad = ' '.repeat(ds.join('').length + SUB(base).length + 1);
    lines.push(`${ds.join('')}${SUB(base)} = ${ds.map((d, i) => `${parseInt(d, 16)}×${base}${SUP(k - i)}`).join(' + ')}`);
    lines.push(`${pad}= ${ds.map((d, i) => String(BigInt(parseInt(d, 16)) * BigInt(base) ** BigInt(k - i))).join(' + ')}`);
    lines.push(`${pad}= ${n}${SUB(10)}`);
  }
  const bin = n.toString(2);
  const g4 = bin.padStart(Math.ceil(bin.length / 4) * 4, '0').match(/.{4}/g);
  const g3 = bin.padStart(Math.ceil(bin.length / 3) * 3, '0').match(/.{3}/g);
  lines.push('', `Hex, 4 bits a digit:   ${g4.join(' ')} → ${g4.map(g => parseInt(g, 2).toString(16).toUpperCase()).join(' ')}`);
  lines.push(`Octal, 3 bits a digit: ${g3.join(' ')} → ${g3.map(g => parseInt(g, 2)).join(' ')}`);
  return lines.join('\n');
}
function parseBool(src) {
  const s = src.replace(/[·∙•×]/g, '.').replace(/⊕/g, '^').replace(/[’‘`]/g, "'").replace(/¬/g, '!');
  const toks = [];
  for (let i = 0; i < s.length;) {
    const r = s.slice(i);
    let m;
    if (/^\s/.test(r)) { i++; continue; }
    if ((m = r.match(/^(nand|nor|and|or|not|xor)(?![a-z])/i))) { toks.push(m[1].toUpperCase()); i += m[1].length; continue; }
    if (/^[a-z]/i.test(r)) { toks.push({v: r[0].toUpperCase()}); i++; continue; }
    if (/^[01]/.test(r)) { toks.push({c: +r[0]}); i++; continue; }
    const op = {'.': 'AND', '*': 'AND', '&': 'AND', '+': 'OR', '|': 'OR', '^': 'XOR', '!': 'NOT', '~': 'NOT', "'": 'POST', '(': '(', ')': ')'}[r[0]];
    if (!op) throw new Error(`"${r[0]}" can't be used. Use letters, . + ' ( ) or AND, OR, NOT, XOR.`);
    toks.push(op); i++;
  }
  let p = 0;
  const peek = () => toks[p];
  const starts = t => t && (typeof t === 'object' || t === '(' || t === 'NOT');
  const orE = () => { let a = xorE(); while (peek() === 'OR' || peek() === 'NOR') { const op = toks[p++]; a = {op, a, b: xorE()}; } return a; };
  const xorE = () => { let a = andE(); while (peek() === 'XOR') { p++; a = {op: 'XOR', a, b: andE()}; } return a; };
  const andE = () => {
    let a = unE();
    for (;;) {
      if (peek() === 'AND' || peek() === 'NAND') { const op = toks[p++]; a = {op, a, b: unE()}; }
      else if (starts(peek())) a = {op: 'AND', a, b: unE()};
      else return a;
    }
  };
  const unE = () => { if (peek() === 'NOT') { p++; return {op: 'NOT', a: unE()}; } let a = atom(); while (peek() === 'POST') { p++; a = {op: 'NOT', a}; } return a; };
  const atom = () => {
    const t = toks[p++];
    if (t === undefined) throw new Error('The expression stops too early.');
    if (t === '(') { const e = orE(); if (toks[p++] !== ')') throw new Error('A closing bracket ) is missing.'); return e; }
    if (typeof t === 'object') return t;
    throw new Error(`Something is missing before ${t === 'POST' ? "'" : t}.`);
  };
  const ast = orE();
  if (p < toks.length) throw new Error('Check the brackets and operators near the end.');
  return ast;
}
const varsOf = (n, set = new Set()) => { if (n.v) set.add(n.v); if (n.a) varsOf(n.a, set); if (n.b) varsOf(n.b, set); return set; };
function evalB(n, e) {
  if (n.v) return e[n.v];
  if ('c' in n) return n.c;
  const a = evalB(n.a, e);
  if (n.op === 'NOT') return 1 - a;
  const b = evalB(n.b, e);
  return {AND: a & b, OR: a | b, XOR: a ^ b, NAND: 1 - (a & b), NOR: 1 - (a | b)}[n.op];
}
const PY_EX = {code: `name = input("What is your name? ")
marks = [int(x) for x in input("Enter 3 marks: ").split()]
average = sum(marks) / len(marks)

print(f"Hi {name}, your average is {average:.2f}")
if average >= 50:
    print("PASS")
else:
    print("FAIL")`, in: 'Aisyah\n70 85 64'};
const WEB_EX = {html: `<div class="card">
  <h1>Nur Aisyah</h1>
  <p>Future Computer Science student</p>
  <ul>
    <li>C++</li>
    <li>Java</li>
    <li>Python</li>
  </ul>
</div>`, css: `.card {
  max-width: 260px;
  padding: 16px;
  border: 2px solid #1f45c4;
  border-radius: 12px;
  font-family: sans-serif;
}
h1 {
  color: #1f45c4;
  margin: 0 0 8px;
}
li {
  color: #d42f2f;
}`};
const box = (x, y, w, h, lines) => `<rect class="sh" x="${x}" y="${y}" width="${w}" height="${h}"/>` + lines.map((t, i) => `<text x="${x + w / 2}" y="${y + h / 2 + (i - (lines.length - 1) / 2) * 19}">${t}</text>`).join('');
const FIG = {
  converter(el, ctx) {
    const id = 'cv-' + ctx;
    let base = 10;
    el.innerHTML = `<div class="conv"><div><label class="f" for="${id}">Number</label><input type="text" id="${id}" value="25" autocomplete="off" autocapitalize="characters" spellcheck="false"><span class="f" id="${id}-b" style="display:block;font-weight:700;margin:12px 0 6px">Written in base</span><div class="seg" role="group" aria-labelledby="${id}-b">${[2, 8, 10, 16].map(b => `<button data-b="${b}" aria-pressed="${b === 10}">${b}</button>`).join('')}</div><p class="err" role="status"></p></div><div class="res" aria-live="polite"></div></div><pre class="work" aria-label="Working"></pre>`;
    const inp = $('input', el), err = $('.err', el), res = $('.res', el), work = $('.work', el);
    const go = () => {
      const r = parseBase(inp.value, base);
      err.textContent = r.err || '';
      if (r.err) { res.innerHTML = ''; work.textContent = ''; return; }
      const bin = r.n.toString(2).replace(/\B(?=(\d{4})+$)/g, ' ');
      res.innerHTML = [[2, 'Binary', bin], [8, 'Octal', r.n.toString(8)], [10, 'Decimal', r.n.toString()], [16, 'Hexadecimal', r.n.toString(16).toUpperCase()]].map(([b, k, v]) => `<div class="${b === base ? 'from' : ''}"><span>${k}<small>base ${b}</small></span><output>${v}</output></div>`).join('');
      work.textContent = working(r.v, base, r.n);
    };
    inp.addEventListener('input', go);
    $$('[data-b]', el).forEach(b => b.addEventListener('click', () => {
      const r = parseBase(inp.value, base), nb = +b.dataset.b;
      if (!r.err) inp.value = r.n.toString(nb).toUpperCase();
      base = nb;
      $$('[data-b]', el).forEach(x => x.setAttribute('aria-pressed', x === b));
      go();
    }));
    go();
  },
  gates(el) {
    const st = {g: 'AND', a: 1, b: 0};
    el.innerHTML = `<div class="gl"><div class="chips" role="group" aria-label="Gate">${Object.keys(GATES).map(g => `<button class="chip" data-g="${g}">${g}</button>`).join('')}</div><div class="gbody"><div><div class="gsvg"></div><div class="gins"><button class="sw" data-in="a"></button><button class="sw" data-in="b"></button><span class="gout" role="status"></span></div></div><div class="tt"></div></div></div>`;
    const draw = () => {
      const one = st.g === 'NOT', f = GATES[st.g], x = one ? f(st.a) : f(st.a, st.b);
      $$('[data-g]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === st.g));
      $('.gsvg', el).innerHTML = gateSVG(st.g, st.a, st.b, x);
      const [ba, bb] = $$('.sw', el);
      ba.textContent = `A = ${st.a}`; ba.setAttribute('aria-pressed', st.a === 1);
      bb.textContent = `B = ${st.b}`; bb.setAttribute('aria-pressed', st.b === 1); bb.hidden = one;
      $('.gout', el).textContent = `X = ${x}`;
      const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      $('.tt', el).innerHTML = `<table><thead><tr><th>A</th>${one ? '' : '<th>B</th>'}<th>X = ${EXPR[st.g]}</th></tr></thead><tbody>${rows.map(r => `<tr class="${r[0] === st.a && (one || r[1] === st.b) ? 'cur' : ''}">${r.map(v => `<td>${v}</td>`).join('')}<td class="x">${f(...r)}</td></tr>`).join('')}</tbody></table>`;
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.g) st.g = b.dataset.g;
      else if (b.dataset.in) st[b.dataset.in] ^= 1;
      else return;
      draw();
    });
    draw();
  },
  truth(el, ctx) {
    const id = 'tt-' + ctx;
    el.innerHTML = `<label class="f" for="${id}">Expression</label><input type="text" id="${id}" value="A.B + C" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="err" role="status"></p><div class="tt tw"></div><p class="mint"></p>`;
    const inp = $('input', el);
    const go = () => {
      let ast, vars;
      try {
        ast = parseBool(inp.value);
        vars = [...varsOf(ast)].sort();
        if (!vars.length) throw new Error('Use at least one variable, such as A.');
        if (vars.length > 5) throw new Error('Use at most five variables.');
      } catch (e) { $('.err', el).textContent = e.message; return; }
      $('.err', el).textContent = '';
      const n = vars.length, rows = [], ones = [];
      for (let i = 0; i < 2 ** n; i++) {
        const env = {};
        vars.forEach((v, j) => { env[v] = (i >> (n - 1 - j)) & 1; });
        const x = evalB(ast, env);
        if (x) ones.push(i);
        rows.push(`<tr><td>${i}</td>${vars.map(v => `<td>${env[v]}</td>`).join('')}<td class="x">${x}</td></tr>`);
      }
      $('.tt', el).innerHTML = `<table><thead><tr><th>Row</th>${vars.map(v => `<th>${v}</th>`).join('')}<th>X</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
      $('.mint', el).textContent = ones.length ? `X = 1 on rows ${ones.join(', ')}, written X = Σm(${ones.join(', ')})` : 'X is 0 on every row.';
    };
    inp.addEventListener('input', go);
    go();
  },
  web(el, ctx) {
    el.innerHTML = `<div class="web"><div><label class="f" for="wh-${ctx}">HTML</label><textarea id="wh-${ctx}" rows="10" spellcheck="false" autocapitalize="off">${esc(WEB_EX.html)}</textarea><label class="f" for="wc-${ctx}">CSS</label><textarea id="wc-${ctx}" rows="10" spellcheck="false" autocapitalize="off">${esc(WEB_EX.css)}</textarea></div><div><p class="pvl">Preview</p><div class="pv"></div></div></div>`;
    const [th, tc] = $$('textarea', el);
    const root = $('.pv', el).attachShadow({mode: 'open'});
    root.addEventListener('click', e => { if (e.target.closest('a, button')) e.preventDefault(); });
    const draw = () => { root.innerHTML = `<style>:host{all:initial;display:block;padding:16px;color:#111;font:16px/1.5 sans-serif}${tc.value}</style>${th.value}`; };
    let t = 0;
    el.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 150); });
    draw();
  },
  flowchart(el) {
    el.innerHTML = `<svg class="flow fc" viewBox="0 0 320 530" role="img" aria-label="Flowchart: Start, read three marks, calculate the average, ask whether the average is at least 50, set status to PASS or FAIL, display the average and status, End.">
<rect class="sh" x="110" y="6" width="100" height="38" rx="19"/><text x="160" y="25">Start</text>
<path class="ln2" d="M160,44 V64" marker-end="url(#ah)"/>
<path class="sh" d="M56,66 H292 L264,110 H28 Z"/><text x="160" y="88">Read mark1, mark2, mark3</text>
<path class="ln2" d="M160,110 V130" marker-end="url(#ah)"/>
${box(22, 132, 276, 52, ['average =', '(mark1 + mark2 + mark3) / 3'])}
<path class="ln2" d="M160,184 V204" marker-end="url(#ah)"/>
<path class="sh" d="M160,206 L230,256 L160,306 L90,256 Z"/><text x="160" y="256">average ≥ 50 ?</text>
<path class="ln2" d="M90,256 H64 V330" marker-end="url(#ah)"/><text class="yn" x="77" y="244">Yes</text>
<path class="ln2" d="M230,256 H256 V330" marker-end="url(#ah)"/><text class="yn" x="243" y="244">No</text>
${box(1, 332, 126, 40, ['status = "PASS"'])}${box(193, 332, 126, 40, ['status = "FAIL"'])}
<path class="ln2" d="M64,372 V398 H256 V372"/><path class="ln2" d="M160,398 V418" marker-end="url(#ah)"/>
<path class="sh" d="M56,420 H292 L264,462 H28 Z"/><text x="160" y="441">Display average, status</text>
<path class="ln2" d="M160,462 V482" marker-end="url(#ah)"/>
<rect class="sh" x="110" y="484" width="100" height="38" rx="19"/><text x="160" y="503">End</text></svg><p class="figcap">The quiz-average algorithm as a flowchart</p>`;
  },
  structures(el) {
    const seq = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="Sequence: statement 1, then 2, then 3">${box(40, 14, 120, 40, ['Statement 1'])}<path class="ln2" d="M100,54 V86" marker-end="url(#ah)"/>${box(40, 90, 120, 40, ['Statement 2'])}<path class="ln2" d="M100,130 V162" marker-end="url(#ah)"/>${box(40, 166, 120, 40, ['Statement 3'])}</svg>`;
    const sel = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="Selection: if the condition is true do A, otherwise do B"><path class="sh" d="M100,14 L160,46 L100,78 L40,46 Z"/><text x="100" y="46">condition?</text><path class="ln2" d="M40,46 V116" marker-end="url(#ah)"/><text class="yn" x="22" y="86">Yes</text><path class="ln2" d="M160,46 V116" marker-end="url(#ah)"/><text class="yn" x="180" y="86">No</text>${box(4, 120, 72, 36, ['do A'])}${box(124, 120, 72, 36, ['do B'])}<path class="ln2" d="M40,156 V184 H160 V156"/><path class="ln2" d="M100,184 V210" marker-end="url(#ah)"/></svg>`;
    const rep = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="Repetition: while the condition is true, run the loop body and test again"><path class="ln2" d="M100,0 V16" marker-end="url(#ah)"/><path class="sh" d="M100,18 L156,52 L100,86 L44,52 Z"/><text x="100" y="52">condition?</text><path class="ln2" d="M100,86 V112" marker-end="url(#ah)"/><text class="yn" x="118" y="100">Yes</text>${box(50, 114, 100, 38, ['loop body'])}<path class="ln2" d="M100,152 V172 H16 V52 H42" marker-end="url(#ah)"/><path class="ln2" d="M156,52 H186 V208" marker-end="url(#ah)"/><text class="yn" x="172" y="40">No</text></svg>`;
    el.innerHTML = `<div class="mini3"><figure>${seq}<figcaption>Sequence</figcaption></figure><figure>${sel}<figcaption>Selection</figcaption></figure><figure>${rep}<figcaption>Repetition</figcaption></figure></div>`;
  },
  symbols(el) {
    const S2 = [
      ['Terminal', 'Start and End of the algorithm', '<rect class="sh" x="4" y="8" width="72" height="28" rx="14"/>'],
      ['Input / output', 'READ or DISPLAY data', '<path class="sh" d="M18,8 H76 L62,36 H4 Z"/>'],
      ['Process', 'A calculation or an assignment', '<rect class="sh" x="6" y="8" width="68" height="28"/>'],
      ['Decision', 'A yes/no question with two exits', '<path class="sh" d="M40,3 L76,22 L40,41 L4,22 Z"/>'],
      ['Flow line', 'Shows the order of the steps', '<path class="ln2" d="M6,22 H70" marker-end="url(#ah)"/>'],
      ['Connector', 'Joins parts of a chart instead of crossing lines', '<circle class="sh" cx="40" cy="22" r="15"/><text x="40" y="22">A</text>'],
      ['Predefined process', 'Calls a function or module defined elsewhere', '<rect class="sh" x="6" y="8" width="68" height="28"/><path class="ln2" d="M15,8 V36 M65,8 V36"/>'],
    ];
    el.innerHTML = `<div class="syms">${S2.map(([n, u, d]) => `<div class="sym"><svg class="fc" width="80" height="44" viewBox="0 0 80 44" aria-hidden="true">${d}</svg><div><b>${n}</b><span>${u}</span></div></div>`).join('')}</div>`;
  },
};

/* ---------- Python in a worker (Pyodide from jsDelivr) ---------- */
const PYO = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const WSRC = `let py = null;
onmessage = async (e) => {
  const {code, stdin, base} = e.data;
  const segs = [];
  let bytes = [], total = 0;
  const flush = () => { if (bytes.length) { segs.push({t: 'o', s: new TextDecoder().decode(new Uint8Array(bytes))}); bytes = []; } };
  const put = (c) => { if (total++ < 200000) bytes.push(c); };
  try {
    if (!py) { importScripts(base + 'pyodide.js'); py = await loadPyodide({indexURL: base}); }
  } catch (err) {
    postMessage({t: 'done', segs, err: 'Python could not load. Check your internet connection and try again.'});
    return;
  }
  postMessage({t: 'loaded'});
  const lines = stdin === '' ? [] : stdin.split('\\n');
  let i = 0;
  py.setStdout({raw: put});
  py.setStderr({raw: put});
  py.setStdin({stdin: () => {
    flush();
    if (i < lines.length) { const v = lines[i++]; segs.push({t: 'i', s: v}); return v + '\\n'; }
    return undefined;
  }});
  const ns = py.globals.get('dict')();
  let err = '';
  try { await py.runPythonAsync(code, {globals: ns}); }
  catch (x) { err = String((x && x.message) || x); }
  try { py.runPython('import sys\\nsys.stdout.flush()\\nsys.stderr.flush()'); } catch (x) {}
  ns.destroy();
  flush();
  postMessage({t: 'done', segs, err});
};`;
const PY = (() => {
  let w = null, busy = false, warm = false;
  const run = (code, stdin, status) => new Promise(resolve => {
    if (busy) return resolve({segs: [], err: 'Another program is still running. Wait for it to finish.'});
    try { if (!w) w = new Worker(URL.createObjectURL(new Blob([WSRC], {type: 'text/javascript'}))); }
    catch (e) { return resolve({segs: [], err: 'This browser blocked the Python runner.'}); }
    busy = true;
    const t0 = Date.now();
    let phase = warm ? 'Starting' : 'Downloading Python', timer = 0;
    const tick = () => status(`${phase}… ${Math.round((Date.now() - t0) / 1000)} s`);
    tick();
    const iv = setInterval(tick, 1000);
    const end = r => { clearInterval(iv); clearTimeout(timer); busy = false; if (w) { w.onmessage = w.onerror = null; } status(''); resolve(r); };
    const kill = msg => { if (w) w.terminate(); w = null; warm = false; end({segs: [], err: msg}); };
    w.onmessage = e => {
      if (e.data.t === 'loaded') { warm = true; phase = 'Running'; timer = setTimeout(() => kill('Stopped after 10 seconds. Check for a loop that never ends.'), 10000); }
      else if (e.data.t === 'done') end(e.data);
    };
    w.onerror = e => { e.preventDefault(); kill('Python could not start here. Check your internet connection and try again.'); };
    w.postMessage({code, stdin, base: PYO});
  });
  return {run};
})();
function cleanErr(t) {
  t = String(t);
  if (!/Traceback/.test(t)) return t;
  const lines = t.trim().split('\n'), last = lines[lines.length - 1];
  const ln = [...t.matchAll(/File "<exec>", line (\d+)/g)].pop();
  return last + (ln ? ` (line ${ln[1]})` : '') + (/EOFError/.test(last) ? '\nThe program asked for more input than you gave it.' : '');
}
function segHTML(r) {
  let h = (r.segs || []).map(s => s.t === 'i' ? `<span class="in">${esc(s.s)}</span>\n` : esc(s.s)).join('');
  if (r.err) h += `<span class="err">${esc(cleanErr(r.err))}</span>`;
  return h || '<span class="small">(no output)</span>';
}
async function runBlock(cb, btn) {
  const d = CBM.get(+cb.dataset.cb), live = $('.live', cb), stdin = stdinOf(runOf(d.opt, 'py'));
  live.hidden = false;
  btn.disabled = true;
  const res = await PY.run(d.code.py, stdin, msg => { if (msg) live.innerHTML = `<span class="lab">${esc(msg)}</span>`; });
  live.innerHTML = `<span class="lab">Your run${stdin ? ', with the sample input' : ''}</span>${segHTML(res)}`;
  btn.disabled = false;
}
function openRunner(code, stdin) {
  initTools();
  $('#py-code').value = code;
  $('#py-in').value = stdin;
  S.py = {code, in: stdin}; save();
  location.hash = 'tool-python';
}

/* ---------- views ---------- */
const lessonList = (m, cur) => `<ol class="lessons">${m.lessons.map((l, i) => {
  const on = S.done[lid(m.id, i + 1)];
  return `<li><a href="#lesson-${m.id}-${i + 1}"${cur === i + 1 ? ' aria-current="page"' : ''}><span class="tick${on ? ' on' : ''}" aria-hidden="true">✓</span><span>${m.id}.${i + 1} ${esc(l.title)}${on ? '<span class="vh"> (done)</span>' : ''}</span><small>${l.mins} min</small></a></li>`;
}).join('')}<li><a href="#quiz-${m.id}"><span class="tick${passed(m.id) ? ' on' : ''}" aria-hidden="true">✓</span><span>Module quiz</span><small>${S.quiz[m.id] ? `best ${S.quiz[m.id].best}/${m.quiz.length}` : `${m.quiz.length} questions`}</small></a></li></ol>`;

function nextLesson() {
  const m = /^lesson-(\d+)-(\d+)$/.exec(S.last || '');
  if (m && MOD(+m[1]) && MOD(+m[1]).lessons[+m[2] - 1]) return [+m[1], +m[2]];
  for (const mod of MODULES) for (let i = 1; i <= mod.lessons.length; i++) if (!S.done[lid(mod.id, i)]) return [mod.id, i];
  return [1, 1];
}
function routeNote() {
  const r = ROUTES[S.route];
  $('#rnote').innerHTML = r ? `<p class="rnote"><span class="hand">${r.name}</span><span>${r.why}</span>${S.lang !== r.lang ? `<button class="linkbtn" data-uselang="${r.lang}">Show code in ${LANG[r.lang]}</button>` : `<span class="small">Code is shown in ${LANG[S.lang]}.</span>`}</p>` : '';
}
let lastW = 0;
function drawRoute(force) {
  const el = $('#route');
  if ($('#v-home').hidden) return;
  const W = el.clientWidth;
  if (!W || (W === lastW && !force)) return;
  lastW = W;
  const n = MODULES.length, horiz = W >= 900, core = S.route ? ROUTES[S.route].core : null, R = 17, C = 2 * Math.PI * R;
  const lw = Math.min(2 * (W + 14) / (n + 1) - 14, 230), pad = lw / 2 + 2, gap = (W - 2 * pad) / (n - 1);
  const paint = (H, mid) => {
    const pts = MODULES.map((m, i) => horiz ? [pad + i * gap, mid + (i % 2 ? 24 : -24)] : [24 + (i % 2 ? 5 : -5), 40 + i * 96]);
    let d = `M${pts[0]}`;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`;
    }
    const dots = MODULES.map((m, i) => {
      const [x, y] = pts[i], f = doneIn(m) / m.lessons.length, full = f === 1;
      return `${core && core.includes(m.id) ? `<circle class="circ" cx="${x}" cy="${y}" r="${R + 7}"/>` : ''}<circle class="${full ? 'full' : 'ring'}" cx="${x}" cy="${y}" r="${R}"/>${!full && f > 0 ? `<circle class="arc" cx="${x}" cy="${y}" r="${R}" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>` : ''}${full ? `<path class="chk" d="M${x - 7},${y} l5,5 l9,-10"/>` : `<text class="num" x="${x}" y="${y}">${m.id}</text>`}`;
    }).join('');
    const labels = MODULES.map((m, i) => {
      const [x, y] = pts[i], q = S.quiz[m.id];
      let cls = 'stop', style;
      if (horiz) {
        style = `left:${Math.max(0, Math.min(W - lw, x - lw / 2))}px;top:${i % 2 ? y + 30 : y - 30}px;width:${lw}px`;
        if (i % 2 === 0) cls += ' up';
      } else style = `left:56px;top:${y - 26}px;width:${W - 56}px`;
      if (core && !core.includes(m.id)) cls += ' dim';
      return `<a class="${cls}" href="#module-${m.id}" style="${style}"><small>Module ${m.id} · ${doneIn(m)}/${m.lessons.length} lessons${q ? ` · quiz ${q.best}/${m.quiz.length}` : ''}</small><b>${esc(m.title)}</b></a>`;
    }).join('');
    el.style.height = H + 'px';
    el.innerHTML = `<svg aria-hidden="true"><path class="path" d="${d}"/>${dots}</svg>${labels}`;
  };
  if (!horiz) return paint(n * 96 + 8);
  paint(340, 170);
  // narrow labels wrap to more lines: make room above and below the wave
  const need = up => Math.max(...$$(up ? '.stop.up' : '.stop:not(.up)', el).map(a => a.offsetHeight)) + 60;
  const top = need(true), bottom = need(false);
  if (top > 170 || bottom > 170) paint(top + bottom, top);
}
function renderHome() {
  const nDone = MODULES.reduce((s, m) => s + doneIn(m), 0);
  const nQuiz = MODULES.filter(m => passed(m.id)).length;
  const nSolved = PRACTICE.filter(p => S.solved[p.id]).length;
  const [cm, cl] = nextLesson();
  $('#resume').innerHTML = `<div class="top3"><div class="stat"><b>${nDone}/${TOTAL}</b><span>lessons done</span></div><div class="stat"><b>${nQuiz}/${MODULES.length}</b><span>quizzes passed</span></div><div class="stat"><b>${nSolved}/${PRACTICE.length}</b><span>problems solved</span></div></div><div class="bar" role="img" aria-label="${Math.round(nDone / TOTAL * 100)}% of lessons done"><i style="width:${nDone / TOTAL * 100}%"></i></div><a class="btn wide" href="#lesson-${cm}-${cl}">${nDone ? 'Continue' : 'Start'}: ${cm}.${cl} ${esc(MOD(cm).lessons[cl - 1].title)}</a><p class="small" style="margin:10px 0 0">Progress is saved in this browser only.</p>`;
  $('#routes').innerHTML = [['', 'All modules'], ...Object.entries(ROUTES).map(([k, r]) => [k, r.name])].map(([k, nm]) => `<button class="chip" data-route="${k}" aria-pressed="${S.route === k}">${nm}</button>`).join('');
  routeNote();
  drawRoute(true);
  const left = PRACTICE.filter(p => !S.solved[p.id]);
  $('#picks').innerHTML = (left.length ? left : PRACTICE).slice(0, 3).map(p => `<a class="pick" href="#prob-${p.id}"><b>${esc(p.title)}</b><span class="lvl ${p.level}">${p.level}</span><span>${p.topic} · Module ${p.mod}</span></a>`).join('');
}
function renderLearn() {
  const core = S.route ? ROUTES[S.route].core : null;
  $('#mods').innerHTML = MODULES.map(m => `<section class="mod${core && !core.includes(m.id) ? ' dim' : ''}" id="m-${m.id}" aria-labelledby="mh-${m.id}"><span class="no" aria-hidden="true">${m.id}</span><div><h2 id="mh-${m.id}">${esc(m.title)}</h2><p>${esc(m.blurb)}</p><div class="refs">${core && core.includes(m.id) ? '<span class="ref core">Core for your route</span>' : ''}${m.refs.map(r => `<span class="ref">${esc(r)}</span>`).join('')}</div>${lessonList(m)}</div></section>`).join('');
}
function renderLesson(mi, li) {
  const m = MOD(mi), l = m.lessons[li - 1], n = m.lessons.length, id = lid(mi, li), pm = MOD(mi - 1);
  S.last = `lesson-${mi}-${li}`; save();
  const prev = li > 1 ? `lesson-${mi}-${li - 1}` : pm ? `lesson-${pm.id}-${pm.lessons.length}` : '';
  const next = li < n ? `lesson-${mi}-${li + 1}` : `quiz-${mi}`;
  const label = S.done[id] ? (li < n ? 'Next lesson' : 'Take the quiz') : (li < n ? 'Mark done, next lesson' : 'Mark done, take the quiz');
  put($('#v-lesson'), `<div class="wrap lesson"><article class="paper"><p class="crumb"><a href="#learn">Lessons</a> › <a href="#module-${mi}">Module ${mi}: ${esc(m.title)}</a></p><div class="lhead"><span class="qno" aria-hidden="true">${mi}.${li}</span><h1 tabindex="-1">${esc(l.title)}</h1></div><div class="meta"><span>Lesson ${li} of ${n} · about ${l.mins} min</span>${m.refs.map(r => `<span class="ref">${esc(r)}</span>`).join('')}</div>${blocks(l.body)}<div class="lnav">${prev ? `<a class="btn ghost" href="#${prev}">← Previous</a>` : '<span></span>'}<button class="btn" data-done="${id}" data-next="${next}">${label} →</button></div></article><aside class="side" aria-label="Lessons in module ${mi}"><h2>Module ${mi}: ${esc(m.title)}</h2>${lessonList(m, li)}</aside></div>`, 'lesson');
}
function renderQuiz(mi) {
  const m = MOD(mi), v = $('#v-quiz');
  v.dataset.m = mi;
  put(v, `<div class="wrap lesson"><div class="paper"><p class="crumb"><a href="#learn">Lessons</a> › <a href="#module-${mi}">Module ${mi}: ${esc(m.title)}</a></p><div class="lhead"><span class="qno" aria-hidden="true">${mi}</span><h1 tabindex="-1">Module ${mi} quiz</h1></div><div class="meta"><span>${m.quiz.length} questions. Pick an answer to see whether it's right, and why.</span></div>${m.quiz.map((q, i) => qCard(q, `Question ${i + 1}`)).join('')}<div class="score" id="qscore" role="status"><p style="margin:0">0 of ${m.quiz.length} answered</p></div></div><aside class="side" aria-label="Lessons in module ${mi}"><h2>Module ${mi}: ${esc(m.title)}</h2>${lessonList(m)}</aside></div>`, 'quiz');
}
function quizProgress() {
  const v = $('#v-quiz'), cards = $$('.qcard', v), done = cards.filter(c => c.dataset.done), right = done.filter(c => c.dataset.ok === '1').length;
  const mi = +v.dataset.m, box2 = $('#qscore');
  if (done.length < cards.length) { box2.innerHTML = `<p style="margin:0">${done.length} of ${cards.length} answered · ${right} correct</p>`; return; }
  const best = Math.max(right, S.quiz[mi] ? S.quiz[mi].best : 0);
  S.quiz[mi] = {best, last: right}; save();
  const nx = MOD(mi + 1);
  box2.innerHTML = `<span class="big">${right}/${cards.length}</span><p>${right === cards.length ? 'Full marks.' : right >= 3 ? 'Passed. Look again at the ones you missed.' : 'Read the lessons again, then retry.'} Your best: ${best}/${cards.length}.</p><div class="row"><button class="btn ghost" data-retry="${mi}">Retry quiz</button>${nx ? `<a class="btn" href="#lesson-${nx.id}-1">Start module ${nx.id}</a>` : '<a class="btn" href="#practice">Go to practice</a>'}</div>`;
}
function renderPractice() {
  const topics = ['All', ...new Set(PRACTICE.map(p => p.topic))];
  if (!topics.includes(S.pf)) S.pf = 'All';
  $('#pfilter').innerHTML = topics.map(t => `<button class="chip" data-pf="${t}" aria-pressed="${S.pf === t}">${t}</button>`).join('');
  put($('#plist'), PRACTICE.filter(p => S.pf === 'All' || p.topic === S.pf).map(p => `<article class="prob${S.solved[p.id] ? ' done' : ''}" id="prob-${p.id}"><header><h2>${esc(p.title)}</h2><span class="lvl ${p.level}">${p.level}</span><a class="ref" href="#module-${p.mod}">${p.topic} · Module ${p.mod}</a></header><p>${esc(p.task)}</p><div class="con solo"><span class="lab">Sample run</span>${runHTML(p.run)}</div><details><summary>Hint</summary><p>${esc(p.hint)}</p></details><details><summary>Solution</summary>${codeBlock(p.code, {run: p.run, hideRun: 1})}</details><label class="solved"><input type="checkbox" data-solved="${p.id}"${S.solved[p.id] ? ' checked' : ''}> I solved it myself</label></article>`).join(''), 'practice');
}
let toolsOn = false, sylOn = false;
function renderTerms(q) {
  q = q.trim().toLowerCase();
  const rows = GLOSSARY.filter(r => !q || r.some(c => c.toLowerCase().includes(q)));
  $('#terms').innerHTML = rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${['English', 'Bahasa Melayu', 'Meaning'][i]}">${esc(c)}</td>`).join('')}</tr>`).join('');
  $('#term-n').textContent = rows.length ? `${rows.length} of ${GLOSSARY.length} terms` : `No term matches "${q}".`;
}
function initTools() {
  if (toolsOn) return;
  toolsOn = true;
  mountFigs($('#v-tools'), 'tools');
  const code = $('#py-code'), inp = $('#py-in');
  code.value = S.py ? S.py.code : PY_EX.code;
  inp.value = S.py ? S.py.in : PY_EX.in;
  const keep = () => { S.py = {code: code.value, in: inp.value}; save(); };
  code.addEventListener('input', keep);
  inp.addEventListener('input', keep);
  $('#py-reset').addEventListener('click', () => { code.value = PY_EX.code; inp.value = PY_EX.in; keep(); });
  $('#py-run').addEventListener('click', async e => {
    const btn = e.currentTarget, out = $('#py-out'), st = $('#py-status');
    btn.disabled = true;
    const res = await PY.run(code.value, inp.value.replace(/\n$/, ''), m => { st.textContent = m; });
    out.innerHTML = `<span class="lab">Output</span>${segHTML(res)}`;
    btn.disabled = false;
  });
  renderTerms('');
  $('#term-q').addEventListener('input', e => renderTerms(e.target.value));
}
function initSyllabus() {
  if (sylOn) return;
  sylOn = true;
  $('#courses').innerHTML = COURSES.map(c => `<article class="course"><p class="inst">${esc(c.inst)} · ${esc(c.level)}</p><h3>${esc(c.code)} · ${esc(c.name)}</h3><p><b>Language:</b> ${esc(c.lang)}</p><ul>${c.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${c.next ? `<p>${esc(c.next)}</p>` : ''}<p style="margin-bottom:0"><b>Prepare with these modules</b></p><div class="mchips">${c.prep.map(id => `<a class="mchip" href="#module-${id}">${id} · ${esc(MOD(id).title)}</a>`).join('')}</div>${c.gap ? `<p class="gap">${esc(c.gap)}</p>` : ''}</article>`).join('');
  $('#srcs').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join('');
}

/* ---------- state changes ---------- */
const syncLang = () => $$('.top .seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
function setLang(l) {
  if (!['cpp', 'java', 'py'].includes(l)) return;
  S.lang = l; save(); syncLang();
  $$('.cb').forEach(fillCB);
  if (!$('#v-home').hidden) routeNote();
}
function setRoute(k, go) {
  S.route = k;
  if (go && ROUTES[k]) S.lang = ROUTES[k].lang;
  save(); syncLang();
  $$('.cb').forEach(fillCB);
  if (go) location.hash = 'home';
  else renderHome();
}

/* ---------- routing ---------- */
const VIEWS = ['home', 'learn', 'lesson', 'quiz', 'practice', 'tools', 'syllabus'];
function show(name) {
  VIEWS.forEach(v => { $('#v-' + v).hidden = v !== name; });
  const tab = name === 'lesson' || name === 'quiz' ? 'learn' : name;
  $$('.tabs a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
let booted = false;
function route() {
  const h = location.hash.slice(1) || 'home';
  let m, target = null, view;
  if ((m = /^lesson-(\d+)-(\d+)$/.exec(h)) && MOD(+m[1]) && MOD(+m[1]).lessons[+m[2] - 1]) { show(view = 'lesson'); renderLesson(+m[1], +m[2]); }
  else if ((m = /^quiz-(\d+)$/.exec(h)) && MOD(+m[1])) { show(view = 'quiz'); renderQuiz(+m[1]); }
  else if (h === 'learn' || ((m = /^module-(\d+)$/.exec(h)) && MOD(+m[1]))) { show(view = 'learn'); renderLearn(); if (h !== 'learn') target = 'm-' + m[1]; }
  else if (h === 'practice' || /^prob-p\d+$/.test(h)) {
    if (h !== 'practice' && PRACTICE.some(p => 'prob-' + p.id === h)) { target = h; S.pf = 'All'; }
    show(view = 'practice'); renderPractice();
  }
  else if (h === 'tools' || /^tool-[a-z]+$/.test(h)) { show(view = 'tools'); initTools(); if (h !== 'tools') target = h; }
  else if (h === 'syllabus') { show(view = 'syllabus'); initSyllabus(); }
  else { show(view = 'home'); renderHome(); }
  const el = target && document.getElementById(target);
  if (el) {
    el.scrollIntoView();
    if (el.classList.contains('mod')) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  } else {
    window.scrollTo(0, 0);
    const h1 = $(`#v-${view} h1`);
    if (h1 && booted) h1.focus({preventScroll: true});
  }
}

document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  const cb = t.closest('.cb');
  if (t.dataset.lang) setLang(t.dataset.lang);
  else if (t.dataset.l) setLang(t.dataset.l);
  else if (t.dataset.uselang) setLang(t.dataset.uselang);
  else if (t.dataset.act === 'copy') copyCode(cb, t);
  else if (t.dataset.act === 'run') runBlock(cb, t);
  else if (t.dataset.act === 'open') { const d = CBM.get(+cb.dataset.cb); openRunner(d.code.py, stdinOf(runOf(d.opt, 'py'))); }
  else if (t.classList.contains('opt')) answer(t);
  else if ('route' in t.dataset) setRoute(t.dataset.route, t.dataset.go);
  else if (t.dataset.done) { S.done[t.dataset.done] = 1; save(); location.hash = t.dataset.next; }
  else if (t.dataset.retry) { renderQuiz(+t.dataset.retry); $('#v-quiz h1').focus(); }
  else if (t.dataset.pf) { S.pf = t.dataset.pf; save(); renderPractice(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.dataset.solved) return;
  if (t.checked) S.solved[t.dataset.solved] = 1; else delete S.solved[t.dataset.solved];
  save();
  t.closest('.prob').classList.toggle('done', t.checked);
});
const routeObserver = new ResizeObserver(() => drawRoute());
routeObserver.observe($('#route'));
window.addEventListener('hashchange', route);
syncLang();
route();
booted = true;
}
