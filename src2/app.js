{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const strip = s => String(s).replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- progress, saved in this browser only ---------- */
const KEY = 'jomkod-v1';
const S = {sfx: true, music: false, ui: 'bm', lang: 'cpp', route: '', lock: 0, done: {}, quiz: {}, solved: {}, xp: 0, streak: 0, day: '', daily: '', miss: {}, pf: 'All', py: null};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked: progress lasts this visit */ }
// the UTP route was removed: anyone on it picks a route again in the profile form
const dropUtp = () => { if (S.route === 'utp') S.route = ''; if (S.profile && S.profile.route === 'utp') delete S.profile.route; };
dropUtp();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } push(); };
// --- account: Supabase email link, plain fetch (no library). Progress rows are protected by RLS on the server.
const SB = 'https://zwzkpyqyoxzerpubenee.supabase.co', SBK = 'sb_publishable_uWplUwMup5PgpT5X5M1DRg_x_IYxnpr', AK = 'jomkod-auth';
let AUTH = null;
try { AUTH = JSON.parse(localStorage.getItem(AK) || 'null'); } catch (e) { /* ignore */ }
const setAuth = a => { AUTH = a; try { a ? localStorage.setItem(AK, JSON.stringify(a)) : localStorage.removeItem(AK); } catch (e) { /* ignore */ } };
const toAuth = j => ({ at: j.access_token, rt: j.refresh_token, exp: Date.now() / 1000 + (j.expires_in || 3600), uid: j.user && j.user.id, email: j.user && j.user.email });
async function sbf(path, opt = {}, token) {
  const r = await fetch(SB + path, { ...opt, headers: { apikey: SBK, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...opt.headers } });
  if (!r.ok) throw new Error(r.status);
  return r.status === 204 ? null : r.json();
}
async function tok() {
  if (!AUTH) return null;
  if (AUTH.exp - 60 < Date.now() / 1000) {
    try { setAuth(toAuth(await sbf('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: AUTH.rt }) }))); } catch (e) { setAuth(null); return null; }
  }
  return AUTH.at;
}
const PK = ['done', 'quiz', 'solved', 'xp', 'streak', 'day', 'daily', 'miss', 'profile', 'lock'];
let pushT = 0;
async function send() {
    try {
      const at = await tok(); if (!at) return;
      const data = {}; PK.forEach(k => { data[k] = S[k]; });
      await sbf('/rest/v1/progress', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ user_id: AUTH.uid, data, updated_at: new Date().toISOString() }) }, at);
    } catch (e) { /* offline: the next save tries again */ }
}
function push() { if (!AUTH) return; clearTimeout(pushT); pushT = setTimeout(send, 1500); }
push.flush = () => { clearTimeout(pushT); return AUTH ? send() : Promise.resolve(); };
async function pull() {
  try {
    const at = await tok(); if (!at) return;
    const rows = await sbf(`/rest/v1/progress?select=data&user_id=eq.${AUTH.uid}`, {}, at), r = rows[0] && rows[0].data;
    if (S.owner !== AUTH.uid) { Object.assign(S, { done: {}, quiz: {}, solved: {}, xp: 0, streak: 0, day: '', daily: '', miss: {}, profile: null, lock: 0, owner: AUTH.uid }); } // local progress belongs to another account (or none): never merge it in
    if (r) { // union of both sides, so nothing earned on either device is lost
      S.lock = Math.max(S.lock || 0, r.lock || 0); // out of hearts on one device locks every device
      S.xp = Math.max(S.xp || 0, r.xp || 0); S.streak = Math.max(S.streak || 0, r.streak || 0);
      S.done = { ...(r.done || {}), ...S.done }; S.miss = { ...(r.miss || {}), ...S.miss };
      Object.keys(r.quiz || {}).forEach(k => { if (qPct(r.quiz[k]) > qPct(S.quiz[k])) S.quiz[k] = r.quiz[k]; });
      if ((r.daily || '') > (S.daily || '')) S.daily = r.daily;
      if (r.profile && r.profile.name && !(S.profile && S.profile.name)) S.profile = r.profile;
      if (r.profile && r.profile.route && S.profile && !S.profile.route) S.profile.route = r.profile.route;
      Object.keys(r.solved || {}).forEach(k => { if (r.solved[k] && !S.solved[k]) S.solved[k] = 1; });
    }
    dropUtp();
    if (S.profile && S.profile.route) S.route = S.profile.route === 'all' ? '' : S.profile.route;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    push();
  } catch (e) { /* offline: keep local */ }
}
{ // coming back from the email link: #access_token=...  (the app also uses the hash for routes, so clean it first)
  const m = /access_token=/.test(location.hash) && new URLSearchParams(location.hash.slice(1));
  if (m && m.get('access_token')) {
    const exp = Number(m.get('expires_in')) || 3600;
    setAuth({ at: m.get('access_token'), rt: m.get('refresh_token'), exp: Date.now() / 1000 + exp, uid: null, email: null });
    history.replaceState(null, '', location.pathname + '#learn');
  }
}
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dstr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dstr(d); };
const streakNow = () => (S.day === today() || S.day === yesterday() ? S.streak : 0);
function addXP(n) {
  S.xp += n;
  if (S.day !== today()) { S.streak = S.day === yesterday() ? S.streak + 1 : 1; S.day = today(); }
  save(); stats();
}

/* ---------- sound: made in the browser with Web Audio, no audio files ---------- */
let AC = null, master = null, musG = null;
const ac = () => {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.9; master.connect(AC.destination); musG = AC.createGain(); musG.gain.value = 0.5; musG.connect(master); }
    catch (e) { return null; }
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
};
const midi = n => 440 * 2 ** ((n - 69) / 12);
function tone(n, at, dur, type, vol, to) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = midi(n);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g); g.connect(to || master); o.start(at); o.stop(at + dur + 0.05);
}
let NB = null;
const noiseBuf = () => NB || (NB = (() => { const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })());
// filtered noise whose filter sweeps from f0 to f1: clicks, swooshes, thuds
function noise(at, dur, type, f0, f1, vol, q, to) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf(); f.type = type; f.Q.value = q || 1;
  f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(f); f.connect(g); g.connect(to || master); s.start(at); s.stop(at + dur + 0.05);
}
// a struck bell: the note plus two inharmonic overtones that die away faster
function bell(n, at, dur, vol) {
  [[1, 1, dur], [2.76, 0.35, dur * 0.5], [5.4, 0.15, dur * 0.25]].forEach(([r, v, d]) => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.value = midi(n) * r;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol * v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + d + 0.05);
  });
}
// a note that glides from n0 to n1 through a low-pass filter: buzzers and the sad trombone
function slide(n0, n1, at, dur, type, vol, lp, to) {
  const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
  o.type = type; f.type = 'lowpass'; f.frequency.value = lp;
  o.frequency.setValueAtTime(midi(n0), at); o.frequency.exponentialRampToValueAtTime(midi(n1), at + dur);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.02); g.gain.setValueAtTime(vol, at + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(f); f.connect(g); g.connect(to || master); o.start(at); o.stop(at + dur + 0.05);
}
// a drum kick: a sine that drops fast in pitch
function kick(at, vol, to) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.frequency.setValueAtTime(160, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.12);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
  o.connect(g); g.connect(to || master); o.start(at); o.stop(at + 0.35);
}
const clap = (at, vol, to) => [0, 0.012, 0.024].forEach(d => noise(at + d, 0.12, 'bandpass', 1500, 1100, vol, 1.5, to));
const hat = (at, vol, to) => noise(at, 0.05, 'highpass', 8000, 9000, vol, 0.7, to);
// a bright arcade blip: square wave with a quick pitch flick up
const blip = (n, at, dur, vol, to) => slide(n - 0.4, n, at, dur, 'square', vol, 4200, to);
const SFX = {
  tap: at => { blip(84, at, 0.05, 0.07); noise(at, 0.025, 'bandpass', 4200, 3000, 0.25, 1.2); },
  swoosh: at => { noise(at, 0.25, 'bandpass', 600, 5200, 0.28, 0.8); slide(60, 84, at, 0.22, 'triangle', 0.08, 3000); },
  ok: at => { blip(83, at, 0.07, 0.1); blip(88, at + 0.07, 0.3, 0.11); bell(95, at + 0.07, 0.6, 0.12); kick(at, 0.35); },
  bad: at => { blip(60, at, 0.1, 0.1); slide(56, 49, at + 0.1, 0.28, 'sawtooth', 0.13, 900); noise(at, 0.1, 'lowpass', 500, 200, 0.25, 0.5); },
  done: at => {
    kick(at, 0.5); clap(at, 0.3);
    [72, 76, 79, 84, 88, 91].forEach((n, i) => blip(n, at + i * 0.06, 0.12, 0.08));
    [72, 76, 79, 84].forEach(n => slide(n, n, at + 0.4, 0.9, 'sawtooth', 0.05, 2600));
    kick(at + 0.4, 0.5); bell(96, at + 0.4, 1.2, 0.15); noise(at + 0.4, 0.8, 'highpass', 6000, 11000, 0.12, 0.5);
  },
  fail: at => { [[64, 63], [62, 61], [60, 59], [59, 47]].forEach(([a, b], i) => slide(a, b, at + i * 0.18, i === 3 ? 0.6 : 0.16, 'square', 0.08, 1400)); },
};
function sfx(name) {
  if (!S.sfx || !ac()) return;
  SFX[name](AC.currentTime + 0.01);
}
// upbeat dance-pop loop at 124 BPM: Am, F, C, G with four-on-the-floor kick, offbeat bass and hats
const BAR = [[45, [0, 3, 7]], [41, [0, 4, 7]], [48, [0, 4, 7]], [43, [0, 4, 7]]], ARP = [0, 1, 2, 3, 2, 1, 0, 2], SIX = 60 / 124 / 4;
const MUS = {timer: 0, step: 0, next: 0};
function musicTick() {
  while (MUS.next < AC.currentTime + 0.4) {
    const [root, ch] = BAR[Math.floor(MUS.step / 16) % 4], i = MUS.step % 16, at = MUS.next;
    if (i % 4 === 0) kick(at, 0.5, musG);
    if (i === 4 || i === 12) clap(at, 0.16, musG);
    if (i % 4 === 2) { hat(at, 0.09, musG); slide(root - 12, root - 12, at, SIX * 1.6, 'sawtooth', 0.09, 500, musG); }
    else if (i % 2) hat(at, 0.035, musG);
    if (i % 2 === 0) { const n = root + 24 + (ARP[i / 2] === 3 ? 12 : ch[ARP[i / 2]]); tone(n, at, SIX * 1.5, 'square', 0.025, musG); }
    if (i === 0 || i === 6 || i === 10) ch.forEach(c => tone(root + 12 + c, at, SIX * 2.5, 'triangle', 0.03, musG));
    MUS.next += SIX; MUS.step++;
  }
}
function startMusic() {
  if (!S.music || MUS.timer || document.hidden || !ac()) return;
  MUS.next = AC.currentTime + 0.05; MUS.step = 0;
  MUS.timer = setInterval(musicTick, 100);
}
function stopMusic() { clearInterval(MUS.timer); MUS.timer = 0; }
function sndUI() {
  [['sfx', 'b-sfx'], ['music', 'b-mus']].forEach(([k, id]) => { const b = document.getElementById(id); b.setAttribute('aria-pressed', !!S[k]); b.setAttribute('aria-label', t(k === 'sfx' ? 'snd_sfx' : 'snd_mus')); });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else startMusic(); });
// browsers only allow sound after a tap, so saved "music on" starts at the first one
document.addEventListener('pointerdown', e => {
  startMusic();
  // every press clicks; answer choices click when chosen, so the same press does not sound twice
  if (e.target.closest('button, a.btn, a.chip, a.mchip, summary, label, .node') && !e.target.closest('.opt, .wchip, .chipc, :disabled')) sfx('tap');
});

/* ---------- words and content in the chosen language ---------- */
const t = (k, v) => { let s = (T[S.ui] || T.en)[k] ?? T.en[k] ?? k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
const LANG = {cpp: 'C++', java: 'Java', py: 'Python', pseudo: 'Pseudocode', html: 'HTML', css: 'CSS'};
const ROUTES = {mat: {lang: 'java', core: [1, 2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14]}, fdn: {lang: 'py', core: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]}, dip: {lang: 'cpp', core: [1, 2, 3, 4, 5, 6, 7, 8, 10, 13]}, deg: {lang: 'cpp', core: [1, 2, 3, 4, 5, 6, 7, 8, 9, 15]}};
const RK = ['mat', 'fdn', 'dip', 'deg'];
const LV = () => Math.max(1, Math.floor((S.xp || 0) / 100)), ROUTE_LV = 5; // 100 XP a level
const routeLocked = () => SEQ && !!(S.profile && S.profile.route) && (S.xp || 0) < ROUTE_LV * 100; // off in the test build with SEQ
// unit colours: leaf, sky, purple, orange, teal, pink (face, lip, lighter text colour for the dark theme); white text passes 4.5:1 on every face
const UC = [['#2d870f', '#1f5e0a', '#8be36a'], ['#0a7bc2', '#086096', '#7cc8f5'], ['#9a44d6', '#7429ab', '#d3a8ff'], ['#ba5d00', '#8c4600', '#ffad5c'], ['#0f857b', '#0a5c55', '#5fd6c8'], ['#d61f69', '#a8164f', '#ff8fbb']];
const MOD = id => MODULES.find(m => m.id === id);
const lid = (m, i) => m + '-' + i;
const doneIn = m => m.lessons.filter((l, i) => S.done[lid(m.id, i + 1)]).length;
const qPct = q => (q ? q.p ?? q.best * 20 : 0); // older saves kept a score out of 5
const passed = id => qPct(S.quiz[id]) >= 60;
const TOTAL = MODULES.reduce((n, m) => n + m.lessons.length, 0);
const BMM = id => S.ui === 'bm' && BM_MOD[id];
const mTitle = m => (BMM(m.id) || m).title;
const mBlurb = m => (BMM(m.id) || m).blurb;
const lTitle = (m, i) => (BMM(m.id) ? BMM(m.id).lessons[i].title : m.lessons[i].title);
const mergeQ = (en, bm) => (bm ? Object.assign({}, en, {q: bm.q || en.q, o: bm.o || en.o, why: bm.why || en.why}) : en);
function mergeBlock(en, bm) {
  if (!bm) return en;
  if (en[0] === 'table') {
    let rows = en[2];
    if (Array.isArray(bm[2])) rows = typeof bm[2][0] === 'string' ? en[2].map((r, j) => [bm[2][j], ...r.slice(1)]) : bm[2];
    return ['table', bm[1] || en[1], rows];
  }
  if (en[0] === 'check') return ['check', mergeQ(en[1], bm[1])];
  return [en[0], bm[1], en[2]];
}
const lBody = (m, i) => { const b = BMM(m.id); return b ? m.lessons[i].body.map((x, k) => mergeBlock(x, b.lessons[i].body[k])) : m.lessons[i].body; };
const mQuiz = m => { const b = BMM(m.id); return m.quiz.map((q, k) => mergeQ(q, b && b.quiz[k])); };
const pText = p => (S.ui === 'bm' && BM_P[p.id]) || p;
const cBM = (map, s) => (S.ui === 'bm' && BM_COURSE[map][s]) || s;

/* ---------- Cil the kancil (mouse-deer): one flat drawing; CSS gives it breath, blinks and moods ---------- */
const CIL = '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse class="c-sh" cx="60" cy="115" rx="24" ry="3.5" fill="#000" opacity=".12"/><g class="c-all"><g class="c-bd"><path d="M84 88q9-4 9 3-1 5-8 4z" fill="#a85f2a"/><ellipse cx="60" cy="94" rx="25" ry="18" fill="#c97b3f"/><path d="M51 83.5l9 4.5 9-4.5M53 89l7 3.5 7-3.5" fill="none" stroke="#fbe9cf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="60" cy="101" rx="13" ry="9" fill="#fbe9cf"/><rect x="46" y="99" width="8" height="16" rx="4" fill="#a85f2a"/><rect x="66" y="99" width="8" height="16" rx="4" fill="#a85f2a"/><path d="M46 111h8v1.6a2.4 2.4 0 0 1-2.4 2.4h-3.2a2.4 2.4 0 0 1-2.4-2.4zM66 111h8v1.6a2.4 2.4 0 0 1-2.4 2.4h-3.2a2.4 2.4 0 0 1-2.4-2.4z" fill="#3a2416"/></g><g class="c-hb"><g class="c-hd"><g class="c-el"><ellipse cx="35" cy="34" rx="9.5" ry="15.5" transform="rotate(-32 35 34)" fill="#b86c33"/><ellipse cx="35.8" cy="35" rx="5" ry="10" transform="rotate(-32 35.8 35)" fill="#f2b39b"/></g><g class="c-er"><ellipse cx="85" cy="34" rx="9.5" ry="15.5" transform="rotate(32 85 34)" fill="#b86c33"/><ellipse cx="84.2" cy="35" rx="5" ry="10" transform="rotate(32 84.2 35)" fill="#f2b39b"/></g><ellipse cx="60" cy="55" rx="30" ry="26.5" fill="#c97b3f"/><path d="M52 30.5q8-4 16 0-3 7-8 9-5-2-8-9z" fill="#a85f2a"/><ellipse cx="60" cy="68.5" rx="16.5" ry="11.5" fill="#fbe9cf"/><g class="c-eo"><g class="c-pu"><ellipse cx="47" cy="52" rx="5.2" ry="6.6" fill="#2b1d14"/><ellipse cx="73" cy="52" rx="5.2" ry="6.6" fill="#2b1d14"/><circle cx="48.8" cy="49.4" r="2" fill="#fff"/><circle cx="74.8" cy="49.4" r="2" fill="#fff"/></g></g><path class="c-eh" display="none" d="M41.5 53.5q5.5-6.5 11 0M67.5 53.5q5.5-6.5 11 0" fill="none" stroke="#2b1d14" stroke-width="3.2" stroke-linecap="round"/><path class="c-br" display="none" d="M41 43.5l9-3M79 43.5l-9-3" fill="none" stroke="#6e3d1c" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="38.5" cy="62" rx="5" ry="3" fill="#f2917f" opacity=".75"/><ellipse cx="81.5" cy="62" rx="5" ry="3" fill="#f2917f" opacity=".75"/><path d="M55.3 61.6q4.7-3 9.4 0-.9 4.2-4.7 5-3.8-.8-4.7-5z" fill="#2b1d14"/><path class="c-m1" d="M55 70.5q5 4.5 10 0" fill="none" stroke="#2b1d14" stroke-width="2.4" stroke-linecap="round"/><path class="c-m2" display="none" d="M54.2 69.5q5.8 9.5 11.6 0z" fill="#2b1d14"/><path class="c-m3" display="none" d="M55.5 73.5q4.5-4 9 0" fill="none" stroke="#2b1d14" stroke-width="2.4" stroke-linecap="round"/></g></g></g><g class="c-sp" display="none" fill="#ffb020"><path d="M99 8q1.5 8.5 10 10-8.5 1.5-10 10-1.5-8.5-10-10 8.5-1.5 10-10z"/><path d="M110 33q.9 5.1 6 6-5.1.9-6 6-.9-5.1-6-6 5.1-.9 6-6z"/><path d="M14 18q.9 5.1 6 6-5.1.9-6 6-.9-5.1-6-6 5.1-.9 6-6z"/></g></svg>';
// moods: idle, hai (ear wave), think (sparkles), ok (hop), bad (head shake), sad, raikan (jumps), still (no motion)
const mascot = mood => `<span class="mz mz-${mood}">${CIL}</span>`;
// Cil talks like an AI chat: a shimmering "thinking" line, then the words stream in. CSS only, so the whole text is in the page for screen readers
const stream = (s, think = 700) => { const w = esc(s).split(' '); return `<span class="strm" style="--d0:${think}ms;--n:${w.length}"><span class="thk" aria-hidden="true"><i class="spk"></i><span class="shim">${esc(t('think'))}</span></span>${w.map((x, i) => `<span class="tk" style="--i:${i}">${x}</span>`).join(' ')}<i class="cur" aria-hidden="true"></i></span>`; };
const ICON = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.6 4.9 12l-2 2 6.6 6.6L21.1 9l-2-2z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v2h3v3a4 4 0 0 1-4 4h-.4A6 6 0 0 1 13 15.9V18h4v3H7v-3h4v-2.1A6 6 0 0 1 7.4 12H7a4 4 0 0 1-4-4V5h3zm12 4v3a2 2 0 0 0 1-1.7V7zM5 7v1.3A2 2 0 0 0 6 10V7z"/></svg>',
  fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2s1 3.5-1.5 6.5C9.6 10.8 8 12 8 15a4 4 0 0 0 8 0c0-1.3-.5-2.3-1-3 2 .5 4 2.6 4 5.5A7 7 0 0 1 5 17.5C5 11 13 9.5 13 2z" fill="#ff8a00"/><path d="M12 13c1 1.5 2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.4 1-2 2-3.5z" fill="#ffd23f"/></svg>',
  loop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2.5a5.5 5.5 0 1 1-1.6-3.9L13 11h7V4z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.5h6.5L9.5 22 20 10h-6.5z" fill="#ffc83d" stroke="#e0a400" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3.1 4.5 6.9 4.5c2.1 0 3.7 1.2 5.1 3 1.4-1.8 3-3 5.1-3 3.8 0 6 3.8 4.5 7.2C19.5 16.4 12 21 12 21z" fill="#e5383b"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5A2.5 2.5 0 0 1 7.5 1H20v17H7.5a1 1 0 0 0 0 2H20v3H7.5A2.5 2.5 0 0 1 5 20.5z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z" fill="#ffc21a"/><path d="M5 19.5h14V22H5z" fill="#e0a100"/></svg>',
};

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
const langIn = code => (code[S.lang] !== undefined ? S.lang : Object.keys(code)[0]);
function fillCB(el) {
  const d = CBM.get(+el.dataset.cb);
  if (!d) return;
  const keys = Object.keys(d.code), l = langIn(d.code), run = runOf(d.opt, l);
  const tabs = keys.length > 1 ? keys.map(k => `<button class="lt" data-l="${k}" aria-pressed="${k === l}">${LANG[k]}</button>`).join('') : `<span class="lt on">${LANG[l]}</span>`;
  const pyBtns = l === 'py' && !d.opt.frag ? `<button class="mini" data-act="run">${t('run')}</button><button class="mini" data-act="open">${t('edit')}</button>` : '';
  el.innerHTML = `<div class="cbh">${tabs}<span class="sp"></span>${pyBtns}<button class="mini" data-act="copy">${t('copy')}</button></div><pre class="code" tabindex="0" aria-label="${LANG[l]}"><code>${hl(d.code[l], l)}</code></pre>${run && !d.opt.hideRun ? `<div class="con"><span class="lab">${t('sample_run')}</span>${runHTML(run)}</div>` : ''}<div class="con live" hidden></div>`;
}
async function copyCode(cb, btn) {
  const d = CBM.get(+cb.dataset.cb);
  try { await navigator.clipboard.writeText(d.code[langIn(d.code)]); btn.textContent = t('copied'); }
  catch (e) {
    const r = document.createRange(); r.selectNodeContents($('pre code', cb));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    btn.textContent = t('selected');
  }
  setTimeout(() => { btn.textContent = t('copy'); }, 1800);
}

/* ---------- lesson blocks ---------- */
function table(head, rows) {
  const long = head.length > 2 && rows.some(r => r.some(c => strip(c).length > 28));
  return `<div class="tw"><table${long ? ' class="stack"' : ''}><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(strip(head[i]))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const say = (label, html, cls) => `<div class="ktip ${cls || ''}"><span class="kt">${mascot('still')}</span><div class="bubble"><small>${label}</small>${html}</div></div>`;
function blocks(body) {
  return body.map(([k, a, c]) => {
    if (k === 'p') return `<p>${a}</p>`;
    if (k === 'h') return `<h3>${a}</h3>`;
    if (k === 'ul' || k === 'ol') return `<${k}>${a.map(x => `<li>${x}</li>`).join('')}</${k}>`;
    if (k === 'table') return table(a, c);
    if (k === 'code') return codeBlock(a, c || {});
    if (k === 'work') return `<pre class="work">${esc(a)}</pre>`;
    if (k === 'tip') return say(t('exam_tip'), a, 'tip');
    if (k === 'rem') return say(t('remember'), a, 'rem');
    if (k === 'fig') return `<div class="fig" data-fig="${a}"></div>`;
    return '';
  }).join('');
}
function put(el, html, ctx) {
  $$('.cb', el).forEach(c => CBM.delete(+c.dataset.cb));
  el.innerHTML = html;
  $$('.cb', el).forEach(fillCB);
  $$('.fig[data-fig]', el).forEach(f => FIG[f.dataset.fig](f, ctx));
}

/* ---------- figures and tools ---------- */
const GATES = {AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b)};
const EXPR = {AND: 'A·B', OR: 'A + B', NOT: "A'", NAND: "(A·B)'", NOR: "(A + B)'", XOR: 'A ⊕ B', XNOR: "(A ⊕ B)'"};
function gateSVG(g, a, b, x) {
  const one = g === 'NOT', base = g.replace(/^N(?=AND|OR)/, '').replace(/^XN/, 'X'), bubble = one || /^N|XNOR/.test(g);
  const shape = {AND: 'M80,20 H120 A40,40 0 0 1 120,100 H80 Z', OR: 'M76,20 Q96,60 76,100 Q130,100 160,60 Q130,20 76,20 Z', XOR: 'M76,20 Q96,60 76,100 Q130,100 160,60 Q130,20 76,20 Z', NOT: 'M80,25 L150,60 L80,95 Z'}[base];
  const tip = one ? 150 : 160, out = bubble ? tip + 12 : tip, inX = {AND: 80, NOT: 80, OR: 84, XOR: 72}[base];
  const w = v => (v ? 'w1' : 'w0');
  const ins = one ? `<path class="${w(a)}" d="M22,60 H${inX}"/><text x="6" y="60">A</text>`
    : `<path class="${w(a)}" d="M22,40 H${inX}"/><path class="${w(b)}" d="M22,80 H${inX}"/><text x="6" y="40">A</text><text x="6" y="80">B</text>`;
  return `<svg viewBox="0 0 262 120" role="img" aria-label="${g} = ${x}">${ins}<path class="${w(x)}" d="M${out},60 H216"/>${base === 'XOR' ? '<path class="body" style="fill:none" d="M64,20 Q84,60 64,100"/>' : ''}<path class="body" d="${shape}"/>${bubble ? `<circle class="body" cx="${tip + 6}" cy="60" r="6"/>` : ''}<circle class="lamp${x}" cx="231" cy="60" r="14"/><text x="250" y="60">X</text></svg>`;
}
function parseBase(raw, base) {
  const v = raw.trim().toUpperCase().replace(/[\s_]/g, '');
  if (!v) return {err: t('cv_empty')};
  const digits = '0123456789ABCDEF'.slice(0, base);
  const bad = [...v].find(ch => !digits.includes(ch));
  if (bad) return {err: t('cv_bad', {c: bad, b: base, d: base === 16 ? '0–9 ' + t('cv_and') + ' A–F' : '0–' + (base - 1)})};
  let n = 0n;
  for (const ch of v) n = n * BigInt(base) + BigInt(digits.indexOf(ch));
  return {n, v};
}
const SUB = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const SUP = s => String(s).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
function working(v, base, n) {
  const lines = [];
  if (base === 10) {
    if (n === 0n) return t('cv_zero');
    if (n > 2n ** 40n) return t('cv_long');
    const W = String(n).length;
    for (let q = n; q > 0n; q /= 2n) lines.push(`${String(q).padStart(W)} ÷ 2 = ${String(q / 2n).padStart(W)}  ${t('cv_rem')} ${q % 2n}`);
    lines.push('', `${t('cv_read')}: ${n}${SUB(10)} = ${n.toString(2)}${SUB(2)}`);
  } else {
    const ds = [...v.replace(/^0+(?=.)/, '')];
    if (ds.length > 16) return t('cv_long');
    const k = ds.length - 1, pad = ' '.repeat(ds.join('').length + SUB(base).length + 1);
    lines.push(`${ds.join('')}${SUB(base)} = ${ds.map((d, i) => `${parseInt(d, 16)}×${base}${SUP(k - i)}`).join(' + ')}`);
    lines.push(`${pad}= ${ds.map((d, i) => String(BigInt(parseInt(d, 16)) * BigInt(base) ** BigInt(k - i))).join(' + ')}`);
    lines.push(`${pad}= ${n}${SUB(10)}`);
  }
  const bin = n.toString(2);
  const g4 = bin.padStart(Math.ceil(bin.length / 4) * 4, '0').match(/.{4}/g), g3 = bin.padStart(Math.ceil(bin.length / 3) * 3, '0').match(/.{3}/g);
  lines.push('', `${t('cv_hex')}: ${g4.join(' ')} → ${g4.map(g => parseInt(g, 2).toString(16).toUpperCase()).join(' ')}`);
  lines.push(`${t('cv_oct')}: ${g3.join(' ')} → ${g3.map(g => parseInt(g, 2)).join(' ')}`);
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
    if (!op) throw new Error(t('tt_char', {c: r[0]}));
    toks.push(op); i++;
  }
  let p = 0;
  const peek = () => toks[p];
  const starts = x => x && (typeof x === 'object' || x === '(' || x === 'NOT');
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
    const x = toks[p++];
    if (x === undefined) throw new Error(t('tt_early'));
    if (x === '(') { const e = orE(); if (toks[p++] !== ')') throw new Error(t('tt_bracket')); return e; }
    if (typeof x === 'object') return x;
    throw new Error(t('tt_missing', {x: x === 'POST' ? "'" : x}));
  };
  const ast = orE();
  if (p < toks.length) throw new Error(t('tt_end'));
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
  border: 3px solid #1769d6;
  border-radius: 16px;
  font-family: sans-serif;
}
h1 {
  color: #1769d6;
  margin: 0 0 8px;
}
li {
  color: #c2410c;
}`};
const box = (x, y, w, h, lines) => `<rect class="sh" x="${x}" y="${y}" width="${w}" height="${h}"/>` + lines.map((s, i) => `<text x="${x + w / 2}" y="${y + h / 2 + (i - (lines.length - 1) / 2) * 19}">${s}</text>`).join('');
const FIG = {
  converter(el, ctx) {
    const id = 'cv-' + ctx;
    let base = 10;
    el.innerHTML = `<div class="conv"><div><label class="fl" for="${id}">${t('l_number')}</label><input type="text" id="${id}" value="25" autocomplete="off" autocapitalize="characters" spellcheck="false"><span class="fl" id="${id}-b">${t('l_base')}</span><div class="seg" role="group" aria-labelledby="${id}-b">${[2, 8, 10, 16].map(b => `<button data-b="${b}" aria-pressed="${b === 10}">${b}</button>`).join('')}</div><p class="err" role="status"></p></div><div class="res" aria-live="polite"></div></div><pre class="work" aria-label="${t('l_work')}"></pre>`;
    const inp = $('input', el), err = $('.err', el), res = $('.res', el), work = $('.work', el);
    const go = () => {
      const r = parseBase(inp.value, base);
      err.textContent = r.err || '';
      if (r.err) { res.innerHTML = ''; work.textContent = ''; return; }
      const bin = r.n.toString(2).replace(/\B(?=(\d{4})+$)/g, ' ');
      res.innerHTML = [[2, 'bin', bin], [8, 'oct', r.n.toString(8)], [10, 'dec', r.n.toString()], [16, 'hex', r.n.toString(16).toUpperCase()]].map(([b, k, v]) => `<div class="${b === base ? 'from' : ''}"><span>${t(k)}<small>${t('base_n', {n: b})}</small></span><output>${v}</output></div>`).join('');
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
    el.innerHTML = `<label class="fl" for="${id}">${t('l_expr')}</label><input type="text" id="${id}" value="A.B + C" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="err" role="status"></p><div class="tt tw"></div><p class="mint"></p>`;
    const inp = $('input', el);
    const go = () => {
      let ast, vars;
      try {
        ast = parseBool(inp.value);
        vars = [...varsOf(ast)].sort();
        if (!vars.length) throw new Error(t('tt_none'));
        if (vars.length > 5) throw new Error(t('tt_many'));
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
      $('.tt', el).innerHTML = `<table><thead><tr><th>${t('tt_row')}</th>${vars.map(v => `<th>${v}</th>`).join('')}<th>X</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
      $('.mint', el).textContent = ones.length ? t('tt_rows', {r: ones.join(', ')}) : t('tt_zero');
    };
    inp.addEventListener('input', go);
    go();
  },
  web(el, ctx) {
    el.innerHTML = `<div class="web"><div><label class="fl" for="wh-${ctx}">HTML</label><textarea id="wh-${ctx}" rows="10" spellcheck="false" autocapitalize="off">${esc(WEB_EX.html)}</textarea><label class="fl" for="wc-${ctx}">CSS</label><textarea id="wc-${ctx}" rows="10" spellcheck="false" autocapitalize="off">${esc(WEB_EX.css)}</textarea></div><div><p class="fl">${t('l_preview')}</p><div class="pv"></div></div></div>`;
    const [th, tc] = $$('textarea', el);
    const root = $('.pv', el).attachShadow({mode: 'open'});
    root.addEventListener('click', e => { if (e.target.closest('a, button')) e.preventDefault(); });
    const draw = () => { root.innerHTML = `<style>:host{all:initial;display:block;padding:16px;color:#111;font:16px/1.5 sans-serif}${tc.value}</style>${th.value}`; };
    let tm = 0;
    el.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 150); });
    draw();
  },
  flowchart(el) {
    el.innerHTML = `<svg class="flow fc" viewBox="0 0 320 530" role="img" aria-label="${t('fc_cap')}">
<rect class="sh" x="110" y="6" width="100" height="38" rx="19"/><text x="160" y="25">${t('fc_start')}</text>
<path class="ln2" d="M160,44 V64" marker-end="url(#ah)"/>
<path class="sh" d="M56,66 H292 L264,110 H28 Z"/><text x="160" y="88">${t('fc_read')}</text>
<path class="ln2" d="M160,110 V130" marker-end="url(#ah)"/>
${box(22, 132, 276, 52, ['average =', '(mark1 + mark2 + mark3) / 3'])}
<path class="ln2" d="M160,184 V204" marker-end="url(#ah)"/>
<path class="sh" d="M160,206 L230,256 L160,306 L90,256 Z"/><text x="160" y="256">average ≥ 50 ?</text>
<path class="ln2" d="M90,256 H64 V330" marker-end="url(#ah)"/><text class="yn" x="77" y="244">${t('fc_yes')}</text>
<path class="ln2" d="M230,256 H256 V330" marker-end="url(#ah)"/><text class="yn" x="243" y="244">${t('fc_no')}</text>
${box(1, 332, 126, 40, ['status = "PASS"'])}${box(193, 332, 126, 40, ['status = "FAIL"'])}
<path class="ln2" d="M64,372 V398 H256 V372"/><path class="ln2" d="M160,398 V418" marker-end="url(#ah)"/>
<path class="sh" d="M56,420 H292 L264,462 H28 Z"/><text x="160" y="441">${t('fc_display')}</text>
<path class="ln2" d="M160,462 V482" marker-end="url(#ah)"/>
<rect class="sh" x="110" y="484" width="100" height="38" rx="19"/><text x="160" y="503">${t('fc_end')}</text></svg><p class="figcap">${t('fc_cap')}</p>`;
  },
  structures(el) {
    const seq = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="${t('st_seq')}">${box(40, 14, 120, 40, [t('st_stmt', {n: 1})])}<path class="ln2" d="M100,54 V86" marker-end="url(#ah)"/>${box(40, 90, 120, 40, [t('st_stmt', {n: 2})])}<path class="ln2" d="M100,130 V162" marker-end="url(#ah)"/>${box(40, 166, 120, 40, [t('st_stmt', {n: 3})])}</svg>`;
    const sel = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="${t('st_sel')}"><path class="sh" d="M100,14 L160,46 L100,78 L40,46 Z"/><text x="100" y="46">${t('st_cond')}</text><path class="ln2" d="M40,46 V116" marker-end="url(#ah)"/><text class="yn" x="22" y="86">${t('fc_yes')}</text><path class="ln2" d="M160,46 V116" marker-end="url(#ah)"/><text class="yn" x="180" y="86">${t('fc_no')}</text>${box(4, 120, 72, 36, [t('st_doA')])}${box(124, 120, 72, 36, [t('st_doB')])}<path class="ln2" d="M40,156 V184 H160 V156"/><path class="ln2" d="M100,184 V210" marker-end="url(#ah)"/></svg>`;
    const rep = `<svg class="fc" viewBox="0 0 200 220" role="img" aria-label="${t('st_rep')}"><path class="ln2" d="M100,0 V16" marker-end="url(#ah)"/><path class="sh" d="M100,18 L156,52 L100,86 L44,52 Z"/><text x="100" y="52">${t('st_cond')}</text><path class="ln2" d="M100,86 V112" marker-end="url(#ah)"/><text class="yn" x="118" y="100">${t('fc_yes')}</text>${box(50, 114, 100, 38, [t('st_body')])}<path class="ln2" d="M100,152 V172 H16 V52 H42" marker-end="url(#ah)"/><path class="ln2" d="M156,52 H186 V208" marker-end="url(#ah)"/><text class="yn" x="172" y="40">${t('fc_no')}</text></svg>`;
    el.innerHTML = `<div class="mini3"><figure>${seq}<figcaption>${t('st_seq')}</figcaption></figure><figure>${sel}<figcaption>${t('st_sel')}</figcaption></figure><figure>${rep}<figcaption>${t('st_rep')}</figcaption></figure></div>`;
  },
  symbols(el) {
    const shapes = ['<rect class="sh" x="4" y="8" width="72" height="28" rx="14"/>', '<path class="sh" d="M18,8 H76 L62,36 H4 Z"/>', '<rect class="sh" x="6" y="8" width="68" height="28"/>', '<path class="sh" d="M40,3 L76,22 L40,41 L4,22 Z"/>', '<path class="ln2" d="M6,22 H70" marker-end="url(#ah)"/>', '<circle class="sh" cx="40" cy="22" r="15"/><text x="40" y="22">A</text>', '<rect class="sh" x="6" y="8" width="68" height="28"/><path class="ln2" d="M15,8 V36 M65,8 V36"/>'];
    el.innerHTML = `<div class="syms">${t('sym').split(';').map((s, i) => { const [n, u] = s.split('|'); return `<div class="sym"><svg class="fc" width="80" height="44" viewBox="0 0 80 44" aria-hidden="true">${shapes[i]}</svg><div><b>${n}</b><span>${u}</span></div></div>`; }).join('')}</div>`;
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
  } catch (err) { postMessage({t: 'done', segs, code: 'load'}); return; }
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
    if (busy) return resolve({segs: [], err: t('py_busy')});
    try { if (!w) w = new Worker(URL.createObjectURL(new Blob([WSRC], {type: 'text/javascript'}))); }
    catch (e) { return resolve({segs: [], err: t('py_blocked')}); }
    busy = true;
    const t0 = Date.now();
    let phase = warm ? t('py_start') : t('py_dl'), timer = 0;
    const tick = () => status(`${phase} ${Math.round((Date.now() - t0) / 1000)} s`);
    tick();
    const iv = setInterval(tick, 1000);
    const end = r => { clearInterval(iv); clearTimeout(timer); busy = false; if (w) { w.onmessage = w.onerror = null; } status(''); resolve(r); };
    const kill = msg => { if (w) w.terminate(); w = null; warm = false; end({segs: [], err: msg}); };
    w.onmessage = e => {
      if (e.data.t === 'loaded') { warm = true; phase = t('py_run'); timer = setTimeout(() => kill(t('py_timeout')), 10000); }
      else if (e.data.t === 'done') end(e.data.code === 'load' ? {segs: [], err: t('py_fail')} : e.data);
    };
    w.onerror = e => { e.preventDefault(); kill(t('py_fail')); };
    w.postMessage({code, stdin, base: PYO});
  });
  return {run};
})();
function cleanErr(s) {
  s = String(s);
  if (!/Traceback/.test(s)) return s;
  const lines = s.trim().split('\n'), last = lines[lines.length - 1];
  const ln = [...s.matchAll(/File "<exec>", line (\d+)/g)].pop();
  return last + (ln ? ` (line ${ln[1]})` : '') + (/EOFError/.test(last) ? '\n' + t('py_eof') : '');
}
function segHTML(r) {
  let h = (r.segs || []).map(s => s.t === 'i' ? `<span class="in">${esc(s.s)}</span>\n` : esc(s.s)).join('');
  if (r.err) h += `<span class="err">${esc(cleanErr(r.err))}</span>`;
  return h || `<span class="small">${t('no_output')}</span>`;
}
async function runBlock(cb, btn) {
  const d = CBM.get(+cb.dataset.cb), live = $('.live', cb), stdin = stdinOf(runOf(d.opt, 'py'));
  live.hidden = false;
  btn.disabled = true;
  const res = await PY.run(d.code.py, stdin, msg => { if (msg) live.innerHTML = `<span class="lab">${esc(msg)}</span>`; });
  live.innerHTML = `<span class="lab">${t('your_run')}${stdin ? t('with_sample') : ''}</span>${segHTML(res)}`;
  btn.disabled = false;
}

/* ---------- exercises made from the lesson's own code ---------- */
const SKIP = /^(#|\/\/|\/\*|\*|using namespace|import |public class Main|public static void main|int main\(|return 0;|[{}]+;?$)/;
const STR = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;
function noComment(line, lang) {
  for (let i = 0, q = ''; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = ''; }
    else if (c === '"' || c === "'") q = c;
    else if (lang === 'py' ? c === '#' : c === '/' && line[i + 1] === '/') return line.slice(0, i);
  }
  return line;
}
const HEAD = /^(int main\(|public static void main|public class Main|def main\(|if __name__)/;
// The code split into runs between main() headers, without comments, includes and lone braces.
// A statement split over several lines stays one item.
function codeSegs(src, lang) {
  const segs = [[]];
  let more = false;
  for (const raw of src.split('\n')) {
    const l = noComment(raw, lang).replace(/\t/g, '    ').trimEnd(), x = l.trim(), g = segs[segs.length - 1];
    if (HEAD.test(x)) { segs.push([]); more = false; continue; }
    if (!x || SKIP.test(x)) continue;
    if (more && g.length) g[g.length - 1] += '\n' + l; else g.push(l);
    more = goesOn(g[g.length - 1], lang);
  }
  return segs.filter(g => g.length);
}
function goesOn(s, lang) {
  if (lang !== 'py') return !/[;{}:]$/.test(s) || /=\s*\{$/.test(s);
  let d = 0;
  for (const c of s.replace(STR, '""')) d += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0;
  return d > 0 || /\\$/.test(s);
}
const DEF = (s, lang) => (lang === 'py' ? /^(def|class)\b/.test(s) : /^(class|struct)\b/.test(s) || (!/;\s*$/.test(s) && /^(?!(if|for|while|switch|catch|else|do|return|new)\b)(?:(?:public|private|protected|static|final|virtual|inline|friend)\s+)*(?:[\w:<>\[\],]+\s+)*[~\w]+\s*\([^;]*\)\s*(?:const\s*)?(?:\{|:.*)?$/.test(s)));
const indent = l => l.length - l.trimStart().length;
const dedent = ls => { const m = Math.min(...ls.map(indent)); return ls.map(l => l.split('\n').map(x => x.slice(Math.min(m, indent(x)))).join('\n')); };
// Lines of an "arrange" answer may trade places only if the run cannot tell: same indent, no control flow,
// no variable one writes and the other reads, and not both doing input/output or calling functions.
const PURE = new Set('print input len int float str range abs max min round pow sqrt toupper tolower to_string stoi stod setw setprecision getline parseInt parseDouble charAt length size equals substring toUpperCase toLowerCase indexOf printf println nextInt nextDouble nextLine next upper lower strip split join replace find isdigit isalpha format'.split(' '));
const CTRL = /[{}]|:$|^(if|else|elif|for|while|do|switch|case|default|return|break|continue|def|class|try|except|public|private|protected)\b/;
const IDS = s => s.match(/[A-Za-z_]\w*/g) || [];
function lineInfo(line) {
  const s = line.trim().replace(STR, '""'), uses = new Set(IDS(s)), defs = new Set();
  let prev = 0;
  for (const m of s.matchAll(/(^|[^=<>!])((?:\/\/|\*\*|<<|>>|[+\-*/%&|^])?=)(?!=)/g)) { const at = m.index + m[1].length; IDS(s.slice(prev, at)).forEach(x => defs.add(x)); prev = at + m[2].length; }
  for (const m of s.matchAll(/([A-Za-z_]\w*)\s*(?:\+\+|--)|(?:\+\+|--)\s*([A-Za-z_]\w*)|>>\s*([A-Za-z_]\w*)|getline\s*\(\s*\w+\s*,\s*([A-Za-z_]\w*)/g)) defs.add(m[1] || m[2] || m[3] || m[4]);
  const d = /^(?:(?:const|final|static|unsigned)\s+)*(?:int|double|float|char|bool|boolean|string|String|long|short|auto|var|Scanner)\b(?:\s*\[\s*\])?\s+(.*)$/.exec(s);
  if (d) d[1].split(',').forEach(x => { const m = /^\s*([A-Za-z_]\w*)/.exec(x); if (m) defs.add(m[1]); });
  // a format-only line (fixed, setprecision) changes later output invisibly, so it counts as uncertain too
  const fx = /^cout\s*<<\s*(fixed|setprecision)|^System\.out\.printf?\(\)/.test(s) || [...s.matchAll(/(new\s+)?([A-Za-z_]\w*)\s*\(/g)].some(m => !m[1] && !PURE.has(m[2]) && !CTRL.test(m[2]));
  return {ind: indent(line), ctrl: CTRL.test(s), io: /\bcout\b|\bcin\b|System\.out|\bprint\(|\binput\(|\.next\w*\(|\bgetline\(/.test(s), fx, defs, uses};
}
// strong: the order surely matters. A call to the lesson's own function may print or change anything,
// so it is never swapped, and windows where only such a call fixes the order are not used.
const strong = (a, b) => a.ind !== b.ind || a.ctrl || b.ctrl || (a.io && b.io) || [...a.defs].some(x => b.uses.has(x)) || [...b.defs].some(x => a.uses.has(x));
const indep = (a, b) => !a.fx && !b.fx && !strong(a, b);
const orderOK = (st, sel) => sel.length === st.lines.length && sel.every((v, p) => sel.slice(p + 1).every(w => w > v || indep(st.info[v], st.info[w])));
function orderEx(code, lang) {
  let best = null, score = -1e9;
  for (const n of [5, 4, 3]) for (const L of best ? [] : codeSegs(code[lang], lang)) {
    const mid = (L.length - n) / 2;
    for (let s = 0; s + n <= L.length; s++) {
      const lines = dedent(L.slice(s, s + n));
      // stay inside the block the window starts in, and start any function or class it holds
      const d0 = DEF(lines[0].trim(), lang);
      if (new Set(lines.map(l => l.trim())).size !== n || lines.some((l, i) => i && (indent(l) < indent(lines[0]) + d0 || DEF(l.trim(), lang)))) continue;
      const info = lines.map(lineInfo);
      let dep = 0, weak = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (strong(info[i], info[j])) dep++; else if (!indep(info[i], info[j])) weak++;
      if (!weak && dep * 100 - Math.abs(s - mid) > score) { score = dep * 100 - Math.abs(s - mid); best = {k: 'order', lang, lines, info}; }
    }
  }
  return best;
}
const TOK = {
  cpp: {io: ['cout', 'cin', 'endl', 'getline'], ctrl: ['if', 'else', 'for', 'while', 'return', 'switch', 'break'], type: ['int', 'double', 'string', 'char', 'void', 'const']},
  java: {io: ['System.out.println', 'System.out.print', 'System.out.printf', 'nextInt', 'nextLine', 'nextDouble'], ctrl: ['if', 'else', 'for', 'while', 'return', 'switch', 'break'], type: ['int', 'double', 'String', 'char', 'void', 'new']},
  py: {io: ['print', 'input'], ctrl: ['if', 'elif', 'else', 'for', 'while', 'return', 'def', 'in'], type: ['int', 'float', 'str', 'len', 'range']},
};
const tokRx = w => new RegExp(`(^|\\W)${w.replace(/\./g, '\\.')}(?!\\w)`);
function blankEx(code, lang, seed) {
  const cats = TOK[lang], hits = [];
  codeSegs(code[lang], lang).forEach(L => L.forEach((line, li) => {
    const bare = line.replace(STR, m => m[0] + ' '.repeat(m.length - 2) + m[0]); // words inside strings are not code
    Object.entries(cats).forEach(([c, ws]) => ws.forEach(w => { const m = tokRx(w).exec(bare); if (m) hits.push({L, li, c, w, col: m.index + m[1].length}); }));
  }));
  const pool = hits.some(h => h.c !== 'type') ? hits.filter(h => h.c !== 'type') : hits;
  if (!pool.length) return null;
  // distractors come from the other word groups, so no wrong option also fits the blank
  // pick a word first (control words first) so endl and print do not crowd out the rest
  const words = [...new Set(['ctrl', 'io', 'type'].flatMap(c => pool.filter(x => x.c === c).map(x => x.w)))];
  const occ = pool.filter(x => x.w === words[seed % words.length]), h = occ[seed % occ.length];
  const others = Object.keys(cats).filter(c => c !== h.c), opts = new Set([h.w]);
  others.forEach(c => opts.add(shuffle(cats[c])[0]));
  for (const w of shuffle(others.flatMap(c => cats[c]))) { if (opts.size >= 4) break; opts.add(w); }
  const from = Math.max(0, h.li - 2), raw = h.L.slice(from, h.li + 3), cut = Math.min(...raw.map(indent));
  return {k: 'blank', lang, w: h.w, ctx: raw.map(l => l.slice(cut)), at: h.li - from, col: h.col - cut, opts: shuffle([...opts])};
}
const mcqEx = q => ({k: 'mcq', q, order: shuffle(q.o.map((x, i) => i))});
function lessonSteps(m, li) {
  const steps = [];
  let card = [], ex = 0;
  const flush = () => { card = []; }; // lessons are questions only: reading cards are dropped
  for (const b of lBody(m, li)) {
    if (b[0] === 'check') { flush(); steps.push(mcqEx(b[1])); continue; }
    if (b[0] === 'h' && card.length) flush();
    card.push(b);
    if (['code', 'fig', 'table', 'work'].includes(b[0]) || card.length >= 3) {
      flush();
      if (b[0] === 'code' && b[2] && b[2].run && b[1].cpp) {
        const lang = b[1][S.lang] ? S.lang : 'cpp';
        ex++;
        const e = (li + ex) % 2 ? orderEx(b[1], lang) || blankEx(b[1], lang, li * 5 + ex) : blankEx(b[1], lang, li * 5 + ex) || orderEx(b[1], lang);
        if (e) steps.push(Object.assign(e, {run: runOf(b[2], lang)}));
      }
    }
  }
  flush();
  const bm = S.ui === 'bm';
  (EXTRA[`${m.id}.${li + 1}`] || []).forEach(x => steps.push(mcqEx({q: bm ? x[4] : x[0], o: bm ? x[5] : x[1], a: x[2], why: bm ? x[6] : x[3], ...(x[7] || {})})));
  ((S.route && RQ[S.route] && RQ[S.route][`${m.id}.${li + 1}`]) || []).forEach(x => steps.push(mcqEx({q: bm ? x[4] : x[0], o: bm ? (x[5] || x[1]) : x[1], a: x[2], why: bm ? x[6] : x[3], ...(x[7] || {})}))); // the picked route's own questions
  return steps;
}

// Every question has a key, so one answered wrong can come back in review.
const tagL = (m, i, steps) => { let n = 0; steps.forEach(s => { if (s.k !== 'learn') s.key = `l${m.id}-${i + 1}-${n++}`; }); return steps; };
const lessonQs = (m, i) => tagL(m, i, lessonSteps(m, i)).filter(s => s.k !== 'learn');
const quizQs = m => mQuiz(m).map((q, k) => Object.assign(mcqEx(q), {key: `q${m.id}-${k}`}));
const unitQs = m => m.lessons.flatMap((l, i) => lessonQs(m, i));
// a unit quiz is its own questions plus up to five from its lessons, like a unit review
const quizSteps = m => shuffle([...quizQs(m), ...shuffle(unitQs(m)).slice(0, 5)]);
const quizLen = m => m.quiz.length + Math.min(5, unitQs(m).length);
// the daily quiz and review use what was learned: done lessons, and units finished or quizzed
function mixPool() {
  const all = [], seen = [];
  routeMods().forEach(m => {
    const qs = quizQs(m);
    all.push(...qs);
    if (S.quiz[m.id] || doneIn(m) === m.lessons.length) seen.push(...qs);
    m.lessons.forEach((l, i) => { const ls = lessonQs(m, i); all.push(...ls); if (S.done[lid(m.id, i + 1)]) seen.push(...ls); });
  });
  // nothing learned yet: a first taste of Unit 1
  return {all, seen: seen.length ? seen : all.filter(s => /^[ql]1-/.test(s.key))};
}
function mixSteps(kind) {
  const {all, seen} = mixPool(), miss = kind === 'review' ? all.filter(s => S.miss[s.key]) : [];
  Object.keys(S.miss).forEach(k => { if (!all.some(s => s.key === k)) delete S.miss[k]; }); // keys whose exercise no longer exists
  return [...shuffle(miss), ...shuffle(seen.filter(s => !miss.includes(s)))].slice(0, kind === 'review' ? 10 : 5);
}

/* ---------- the lesson session ---------- */
let SES = null;
const ses = $('#session'), sBody = $('#s-body'), sFoot = $('#s-foot'), sBtn = $('#s-btn'), sAlt = $('#s-alt');
function openSession(kind, mi, li) {
  const m = MOD(mi), mix = kind === 'daily' || kind === 'review';
  if (!mix && (!m || (kind === 'lesson' && !m.lessons[li - 1]))) return;
  const steps = mix ? mixSteps(kind) : kind === 'lesson' ? shuffle(tagL(m, li - 1, lessonSteps(m, li - 1))) : quizSteps(m); // keys are tagged before the shuffle, so review still finds each question
  const locked = S.lock > Date.now();
  SES = {kind, m, li, steps, i: 0, hearts: locked ? 0 : 5, first: 0, nEx: steps.filter(s => s.k !== 'learn').length, t0: Date.now(), state: 'idle', sel: null};
  ses.hidden = false;
  document.body.classList.add('in-ses');
  $('.side').inert = $('.shell').inert = true;
  sfx('swoosh');
  $('#s-end').hidden = $('#s-fail').hidden = true;
  if (locked) { $('#s-hearts').textContent = 0; $('#s-bar').style.width = '0%'; sBody.innerHTML = ''; return fail(); }
  renderStep();
  ses.focus();
}
function hideSession() {
  if (SES) sfx('swoosh');
  SES = null;
  ses.hidden = $('#dlg').hidden = true;
  ses.inert = $('.side').inert = $('.shell').inert = false;
  document.body.classList.remove('in-ses');
}
function closeSession() {
  if (!SES) return;
  hideSession();
  if (/^(lesson|quiz)-|^(daily|review)$/.test(location.hash.slice(1))) location.hash = 'learn';
  else renderLearn();
}
function setFoot(mode, label, alt) {
  sFoot.className = 's-foot' + (mode ? ' ' + mode : '');
  $('#s-fb').hidden = mode !== 'ok' && mode !== 'bad';
  sBtn.textContent = label;
  sBtn.className = 'btn' + (mode === 'ok' ? ' green' : mode === 'bad' ? ' red' : '');
  sBtn.disabled = false;
  sAlt.hidden = !alt;
  if (alt) sAlt.textContent = alt;
}
function renderStep() {
  const st = SES.steps[SES.i];
  $('#s-bar').style.width = (SES.i / SES.steps.length * 100) + '%';
  $('#s-hearts').textContent = SES.hearts;
  SES.state = 'idle';
  SES.sel = st.k === 'order' ? [] : null;
  sBody.classList.remove('shake'); // or it replays when the hidden session shows again
  $('.s-hp').classList.remove('hit');
  const title = SES.kind === 'lesson' ? `${SES.m.id}.${SES.li} ${lTitle(SES.m, SES.li - 1)}` : SES.kind === 'quiz' ? `${t('unit_quiz')} ${SES.m.id}` : t(SES.kind === 'daily' ? 'daily' : 'review');
  let html = '';
  if (st.k === 'learn') {
    html = (SES.i === 0 ? `<div class="kline"><div class="kb">${mascot('hai')}</div><div class="bubble">${stream(t('lets_learn', {x: title}))}</div></div>` : '') + `<div class="lc">${blocks(st.blocks)}</div>`;
  } else if (st.k === 'mcq') {
    html = `<p class="ex-k">${t('ex_mcq')}</p><h2 class="ex-q">${esc(st.q.q)}</h2>${st.q.qc ? `<pre class="qc">${esc(st.q.qc)}</pre>` : ''}<div class="opts" role="group">${st.order.map((oi, n) => `<button class="opt${st.q.m ? ' mono' : ''}" data-o="${oi}" aria-pressed="false"><kbd>${n + 1}</kbd><span>${esc(st.q.o[oi])}</span></button>`).join('')}</div>`;
  } else if (st.k === 'order') {
    st.bank = shuffle(st.lines.map((x, i) => i));
    if (st.bank.every((v, i) => v === i)) st.bank.reverse();
    html = `<p class="ex-k">${t('ex_order')} · ${LANG[st.lang] || ''}</p>${runBox(st)}<div class="ord-ans" data-empty="${esc(t('order_empty'))}"></div><div class="ord-bank"></div>`;
  } else {
    html = `<p class="ex-k">${t('ex_blank')} · ${LANG[st.lang] || ''}</p>${runBox(st)}<pre class="code ex-code"><code>${st.ctx.map((l, i) => `<span class="ln">${i === st.at ? hlLine(l.slice(0, st.col) + '\u2063' + l.slice(st.col + st.w.length), st.lang).replace('\u2063', '<span class="blank">____</span>') : hlLine(l, st.lang)}</span>`).join('')}</code></pre><div class="wchips" role="group">${st.opts.map((w, n) => `<button class="wchip" data-w="${esc(w)}" aria-pressed="false"><kbd>${n + 1}</kbd> ${esc(w)}</button>`).join('')}</div>`;
  }
  put(sBody, `<p class="s-title">${esc(title)}</p>${html}`, 'ses');
  sBody.classList.remove('step-in'); void sBody.offsetWidth; sBody.classList.add('step-in');
  if (st.k === 'order') drawOrder();
  setFoot('', st.k === 'learn' ? t('cont') : t('check'));
  if (st.k !== 'learn') sBtn.disabled = true;
  $('.s-main').scrollTop = 0;
}
// the program's sample run, so the order of output lines can be worked out rather than remembered
const runBox = st => (st.run ? `<div class="con solo ex-run"><span class="lab">${t('sample_run')}</span>${runHTML(st.run)}</div>` : '');
function drawOrder() {
  const st = SES.steps[SES.i];
  const chip = (i, where) => `<button class="chipc" data-ord="${i}" data-where="${where}"><code>${hlLine(st.lines[i], st.lang)}</code></button>`;
  $('.ord-ans', sBody).innerHTML = SES.sel.map(i => chip(i, 'ans')).join('');
  $('.ord-bank', sBody).innerHTML = st.bank.filter(i => !SES.sel.includes(i)).map(i => chip(i, 'bank')).join('');
  sBtn.disabled = SES.sel.length !== st.lines.length;
}
function pick(btn) {
  if (!SES || SES.state !== 'idle') return;
  sfx('tap');
  const st = SES.steps[SES.i];
  if (st.k === 'mcq') {
    SES.sel = +btn.dataset.o;
    $$('.opt', sBody).forEach(o => o.setAttribute('aria-pressed', o === btn));
  } else if (st.k === 'blank') {
    SES.sel = btn.dataset.w;
    $$('.wchip', sBody).forEach(o => o.setAttribute('aria-pressed', o === btn));
    $('.blank', sBody).textContent = SES.sel;
  } else if (st.k === 'order') {
    const i = +btn.dataset.ord;
    SES.sel = btn.dataset.where === 'bank' ? [...SES.sel, i] : SES.sel.filter(x => x !== i);
    drawOrder();
    return;
  }
  sBtn.disabled = false;
}
function grade() {
  const st = SES.steps[SES.i];
  const ok = st.k === 'mcq' ? SES.sel === st.q.a : st.k === 'blank' ? SES.sel === st.w : orderOK(st, SES.sel);
  if (st.key && !st.retry) { if (ok) delete S.miss[st.key]; else S.miss[st.key] = 1; save(); }
  SES.state = 'checked';
  $$('.opt, .wchip, .chipc', sBody).forEach(b => { b.disabled = true; });
  if (st.k === 'mcq') $$('.opt', sBody).forEach(o => { if (+o.dataset.o === st.q.a) o.classList.add('right'); else if (o.getAttribute('aria-pressed') === 'true') o.classList.add('wrong'); });
  if (ok) { if (!st.retry) SES.first++; }
  else {
    SES.hearts--;
    $('#s-hearts').textContent = Math.max(0, SES.hearts);
    $('.s-hp').classList.remove('hit'); void $('.s-hp').offsetWidth; $('.s-hp').classList.add('hit');
    sBody.classList.remove('shake', 'step-in'); void sBody.offsetWidth; sBody.classList.add('shake');
    if (!st.retry) SES.steps.push(st.k === 'mcq' ? Object.assign(mcqEx(st.q), {retry: 1}) : Object.assign({}, st, {retry: 1}));
  }
  sfx(ok ? 'ok' : 'bad');
  const praise = t('praise').split('|');
  const answer = st.k === 'mcq' ? st.q.o[st.q.a] : st.k === 'blank' ? st.w : st.lines.join('\n');
  $('#s-fb-t').textContent = ok ? praise[Math.floor(Math.random() * praise.length)] : t('wrong');
  $('#s-fb-d').innerHTML = ok ? (st.k === 'mcq' ? esc(st.q.why) : '') : `${t('answer_was')} <b class="${st.k === 'mcq' ? '' : 'mono'}">${esc(answer)}</b>${st.k === 'mcq' ? '<br>' + esc(st.q.why) : ''}`;
  $('#s-fb .kb').innerHTML = mascot(ok ? 'ok' : 'bad'); // a new element each time, so the reaction plays again
  setFoot(ok ? 'ok' : 'bad', t('cont'));
}
function next() {
  if (SES.hearts <= 0) return fail();
  SES.i++;
  if (SES.i >= SES.steps.length) return finish();
  sfx('swoosh');
  renderStep();
}
const LOCK_MS = 5 * 3600e3; // out of hearts: wait 5 hours before trying again
function fail() {
  if (S.lock <= Date.now()) { S.lock = Date.now() + LOCK_MS; save(); }
  const left = Math.ceil((S.lock - Date.now()) / 60e3);
  $('#s-fail p').textContent = t('out_wait', {t: `${Math.floor(left / 60)}${t('u_h')} ${left % 60}${t('u_m')}`});
  SES.state = 'fail';
  sfx('fail');
  sBody.innerHTML = '';
  $('#s-fail').hidden = false;
  $('#s-fail .kbig').innerHTML = mascot('sad');
  setFoot('', t('close'));
}
function finish() {
  SES.state = 'end';
  sfx('done');
  const perfect = SES.first === SES.nEx, m = SES.m;
  let xp;
  const acc = SES.nEx ? Math.round(SES.first / SES.nEx * 100) : 100;
  if (SES.kind === 'lesson') { xp = 10 + (perfect ? 5 : 0); S.done[lid(m.id, SES.li)] = 1; }
  else if (SES.kind === 'quiz') { xp = SES.first * 3; S.quiz[m.id] = {p: Math.max(acc, qPct(S.quiz[m.id]))}; }
  else { xp = SES.first * 2; if (SES.kind === 'daily' && S.daily !== today()) { xp += 10; S.daily = today(); } }
  addXP(xp);
  const secs = Math.round((Date.now() - SES.t0) / 1000);
  $('#s-bar').style.width = '100%';
  sBody.innerHTML = '';
  $('#s-end').hidden = false;
  $('#s-end-t').textContent = SES.kind === 'lesson' ? t('lesson_done') : SES.kind === 'quiz' ? t('quiz_done') : t('mix_done');
  $('#s-stats').innerHTML = [['gold', t('st_xp'), '+' + xp], ['green', t('st_acc'), acc + '%'], ['blue', t('st_time'), `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`]].map(([c, k, v], i) => `<div class="stile ${c}" style="animation-delay:${0.15 + i * 0.12}s"><span>${k}</span><b>${v}</b></div>`).join('');
  const xb = $('#s-stats b'); // XP counts up
  if (!RM && xp > 0) { const t0 = performance.now(), tick = now => { const k = Math.min(1, (now - t0) / 700); xb.textContent = '+' + Math.round(xp * k); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  $('#s-end .kbig').innerHTML = mascot('raikan');
  setFoot('', t('cont'));
}
function primary() {
  if (!SES) return;
  if (SES.state === 'end') return closeSession();
  if (SES.state === 'fail') return closeSession();
  const st = SES.steps[SES.i];
  if (st.k === 'learn' || SES.state === 'checked') return next();
  if (!sBtn.disabled) grade();
}
sBtn.addEventListener('click', primary);
sAlt.addEventListener('click', closeSession);
const dlg = open => { $('#dlg').hidden = !open; ses.inert = open; if (open) $('#dlg-keep').focus(); else ses.focus(); };
$('#s-x').addEventListener('click', () => (!SES || SES.state === 'end' || SES.i === 0 ? closeSession() : dlg(true)));
$('#dlg-keep').addEventListener('click', () => dlg(false));
$('#dlg-quit').addEventListener('click', closeSession);
document.addEventListener('keydown', e => {
  if (!SES) { if (e.key === 'Escape') closePop(); return; }
  if (e.key === 'Escape') { e.preventDefault(); if (!$('#dlg').hidden) dlg(false); else $('#s-x').click(); return; }
  if (!$('#dlg').hidden || e.target.matches('input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
  const tg = e.target.closest('button, a, summary, pre');
  // Enter checks or continues, unless focus is on another control; on a chosen answer it checks too
  if (e.key === 'Enter' && !sBtn.disabled && (!tg || (tg.matches('.opt, .wchip') && tg.getAttribute('aria-pressed') === 'true'))) { e.preventDefault(); primary(); return; }
  const n = +e.key;
  if (n >= 1 && n <= 9 && SES.state === 'idle') { const b = $$('.opt, .wchip', sBody)[n - 1]; if (b) pick(b); }
});

/* ---------- learn: the path ---------- */
const OFFS = [0, 44, 70, 44, 0, -44, -70, -44];
const routeMods = () => (S.route && ROUTES[S.route] ? MODULES.filter(m => ROUTES[S.route].core.includes(m.id)) : MODULES);
function nextUp() {
  for (const m of routeMods()) {
    for (let i = 1; i <= m.lessons.length; i++) if (!S.done[lid(m.id, i)]) return {kind: 'lesson', m: m.id, i};
    if (!passed(m.id)) return {kind: 'quiz', m: m.id, i: 0};
  }
  return null;
}
const SEQ = true; // lessons and quizzes open in order: the next one unlocks when the one before it is done
const isOpen = (kind, mi, li) => {
  if (!SEQ || (kind === 'lesson' ? S.done[lid(mi, li)] : passed(mi))) return true;
  const up = nextUp();
  return !up || (up.kind === kind && up.m === mi && (kind === 'quiz' || up.i === li));
};
let saidLast = ''; // Cil streams a line only when it is new, not on every redraw of the page
function renderLearn() {
  const up = nextUp(), core = S.route ? ROUTES[S.route].core : null;
  const upName = up ? (up.kind === 'lesson' ? `${up.m}.${up.i} ${lTitle(MOD(up.m), up.i - 1)}` : `${t('unit_quiz')} ${up.m}`) : '';
  const nDone = MODULES.reduce((s, m) => s + doneIn(m), 0);
  const msg = !nDone && !Object.keys(S.quiz).length ? t('k_new') : up ? t('k_back', {x: upName}) : t('k_all'), fresh = msg !== saidLast;
  saidLast = msg;
  $('#rail').innerHTML = `<div class="kcard"><div class="kbub">${mascot(fresh ? 'hai' : 'idle')}</div><div class="say"><p>${S.profile && S.profile.name ? `<b>${esc(t('hi', {n: S.profile.name.split(' ')[0]}))}</b> ` : ''}${fresh ? stream(msg) : esc(msg)}</p>${up ? `<a class="btn" href="#${up.kind === 'lesson' ? `lesson-${up.m}-${up.i}` : `quiz-${up.m}`}">${nDone ? t('cont') : t('start')}</a>` : '<a class="btn" href="#practice">' + t('nav_practice') + '</a>'}</div></div>
${dqTiles()}
<div class="card set"><h3>${t('code_lang')}</h3><div class="seg full" role="group" aria-label="${t('code_lang')}">${['cpp', 'java', 'py'].map(l => `<button data-lang="${l}" aria-pressed="${S.lang === l}">${LANG[l]}</button>`).join('')}</div>
<h3>${t('route')}</h3><p class="rnote"><b>${t(S.route ? 'r_' + S.route : 'r_all')}</b> · ${routeLocked() ? t('route_lock', {n: ROUTE_LV, x: S.xp || 0, need: ROUTE_LV * 100}) : `<a href="#profile">${t('route_prof')}</a>`}</p><p class="rnote">${S.route ? `${t('route_n', {n: core.length})} ${(n => n ? t('route_q', {n}) + ' ' : '')(Object.values(RQ[S.route] || {}).reduce((k, v) => k + v.length, 0))}${t('why_' + S.route)} ` : ''}${S.route && S.lang !== ROUTES[S.route].lang ? `<button class="linkbtn" data-lang="${ROUTES[S.route].lang}">${t('use_lang', {l: LANG[ROUTES[S.route].lang]})}</button>` : t('shown_in', {l: LANG[S.lang]})}</p></div>
<div class="card stt"><div class="bar" role="img" aria-label="${nDone}/${TOTAL}"><i style="width:${Math.round(nDone / TOTAL * 100)}%"></i></div><ul class="stl"><li><span>${t('st_lessons')}</span><b>${nDone}/${TOTAL}</b></li><li><span>${t('st_quiz')}</span><b>${MODULES.filter(m => passed(m.id)).length}/${MODULES.length}</b></li><li><span>${t('st_solved')}</span><b>${PRACTICE.filter(p => S.solved[p.id]).length}/${PRACTICE.length}</b></li></ul><p class="small">${t('saved_local')}</p></div>`;
  $('#path').innerHTML = MODULES.map((m, u) => {
    if (core && !core.includes(m.id)) return ''; // a route shows only its own units
    const [c, cd, cl] = UC[u % UC.length], isCore = core && core.includes(m.id);
    const items = [...m.lessons.map((l, i) => ({kind: 'lesson', i: i + 1})), {kind: 'quiz', i: 0}];
    return `<section class="unit${core && !isCore ? ' dim' : ''}" id="unit-${m.id}" style="--u:${c};--ud:${cd};--ut:light-dark(${c},${cl})"><header class="ub"><div><p class="ub-n">${t('unit', {n: m.id})}${isCore ? ` · ${t('core')}` : ''} · ${doneIn(m)}/${m.lessons.length}</p><h2>${esc(mTitle(m))}</h2></div><button class="ub-g" type="button" data-guide="${m.id}" aria-expanded="false" aria-controls="ug-${m.id}">${ICON.book}<span>${t('guide')}</span></button></header><div class="ub-x" id="ug-${m.id}" hidden><p class="ub-d">${esc(mBlurb(m))}</p><p class="ub-r">${m.refs.map(esc).join(' · ')}</p></div><div class="nodes">${up && up.m === m.id ? `<div class="pm" aria-hidden="true">${mascot('think')}</div>` : ''}${items.map((it, k) => {
      const done = it.kind === 'lesson' ? S.done[lid(m.id, it.i)] : passed(m.id);
      const cur = up && up.m === m.id && up.kind === it.kind && up.i === it.i, x = OFFS[k % OFFS.length];
      const name = it.kind === 'lesson' ? `${m.id}.${it.i} ${lTitle(m, it.i - 1)}` : `${t('unit_quiz')} ${m.id}`;
      const shut = !done && !cur && !isOpen(it.kind, m.id, it.i);
      return `<div class="nrow" style="--x:${x}px">${cur ? `<span class="tip-start">${t('start')}</span>` : ''}<button class="node ${done ? 'done' : cur ? 'cur' : 'todo'}${it.kind === 'quiz' ? ' quiz' : ''}${shut ? ' shut' : ''}" data-pop="${it.kind}:${m.id}:${it.i}" aria-label="${esc(name)}${shut ? ` (${t('locked')})` : ''}" aria-expanded="false">${shut ? ICON.lock : it.kind === 'quiz' ? ICON.trophy : done ? ICON.check : ICON.star}</button></div>`;
    }).join('')}</div></section>`;
  }).join('');
  fitRail();
}
const fitRail = () => { const r = $('#rail'); r.style.top = Math.min(88, innerHeight - r.offsetHeight - 16) + 'px'; };
addEventListener('resize', fitRail);
function dqTiles() {
  const {all, seen} = mixPool(), nMiss = all.filter(s => S.miss[s.key]).length, n = Math.min(5, seen.length), did = S.daily === today();
  const tile = (href, cls, icon, name, sub) => `<a class="dq-t" href="#${href}"><span class="dq-i ${cls}">${icon}</span><b>${name}</b><small>${sub}</small></a>`;
  return `<section class="card dq"><h3>${t('dq_h')}</h3>${tile('daily', did ? 'ok' : '', did ? ICON.check : ICON.fire, t('daily'), did ? t('daily_done') : t('daily_sub', {n, x: 10 + n * 2}))}${tile('review', 'lp', ICON.loop, t('review'), nMiss ? t('review_miss', {n: Math.min(10, nMiss)}) : t('review_sub', {n: Math.min(10, seen.length)}))}</section>`;
}
function closePop() {
  $$('.pop').forEach(p => p.remove());
  $$('.popped').forEach(x => x.classList.remove('popped'));
  $$('.node[aria-expanded=true]').forEach(n => n.setAttribute('aria-expanded', 'false'));
}
function togglePop(btn) {
  const was = btn.getAttribute('aria-expanded') === 'true';
  closePop();
  if (was) return;
  const [kind, mi, li] = btn.dataset.pop.split(':'), m = MOD(+mi);
  const title = kind === 'lesson' ? `${m.id}.${li} ${lTitle(m, +li - 1)}` : `${t('unit_quiz')} ${m.id}`;
  const qn = kind === 'quiz' ? quizLen(m) : 0, sub = kind === 'lesson' ? t('lesson_of', {n: li, t: m.lessons.length}) : t('quiz_sub', {n: qn});
  const pop = document.createElement('div');
  pop.className = isOpen(kind, +mi, +li) ? 'pop' : 'pop shut';
  pop.innerHTML = !isOpen(kind, +mi, +li) ? `<b>${esc(title)}</b><span>${sub}</span><span>${t('locked_msg')}</span>` : `<b>${esc(title)}</b><span>${sub}</span><a class="btn light" href="#${kind === 'lesson' ? `lesson-${mi}-${li}` : `quiz-${mi}`}">${t('start')} <span class="num">+${kind === 'lesson' ? 10 : qn * 3} XP</span></a>`;
  btn.parentElement.append(pop);
  btn.parentElement.classList.add('popped');
  btn.closest('.unit').classList.add('popped');
  btn.setAttribute('aria-expanded', 'true');
}

/* ---------- practice, tools, syllabus ---------- */
function renderPractice() {
  const topics = ['All', ...new Set(PRACTICE.map(p => p.topic))];
  if (!topics.includes(S.pf)) S.pf = 'All';
  $('#pfilter').innerHTML = topics.map(x => `<button class="chip" data-pf="${x}" aria-pressed="${S.pf === x}">${x === 'All' ? t('all') : t('topic_' + x)}</button>`).join('');
  put($('#plist'), PRACTICE.filter(p => S.pf === 'All' || p.topic === S.pf).map(p => { const x = pText(p); return `<article class="card prob${S.solved[p.id] ? ' done' : ''}" id="prob-${p.id}"><header><h2>${esc(x.title)}</h2><span class="lvl ${p.level}">${t('lvl_' + p.level)}</span><a class="ref" href="#unit-${p.mod}">${t('topic_' + p.topic)} · ${t('unit', {n: p.mod})}</a></header><p>${esc(x.task)}</p><div class="con solo"><span class="lab">${t('sample_run')}</span>${runHTML(p.run)}</div><details><summary>${t('hint')}</summary><p>${esc(x.hint)}</p></details><details><summary>${t('solution')}</summary>${codeBlock(p.code, {run: p.run, hideRun: 1})}</details><label class="solved"><input type="checkbox" data-solved="${p.id}"${S.solved[p.id] ? ' checked' : ''}> ${t('i_solved')}</label></article>`; }).join(''), 'practice');
}
function renderTerms(q) {
  q = q.trim().toLowerCase();
  const rows = GLOSSARY.map((r, i) => [r[0], r[1], S.ui === 'bm' ? BM_GLOSS[i] : r[2]]).filter(r => !q || r.some(c => c.toLowerCase().includes(q)));
  $('#terms').innerHTML = rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${['English', 'Bahasa Melayu', t('th_mean')][i]}">${esc(c)}</td>`).join('')}</tr>`).join('');
  $('#term-n').textContent = rows.length ? t('terms_n', {n: rows.length, t: GLOSSARY.length}) : t('terms_none', {q});
}
let toolsOn = '';
function renderTools() {
  if (toolsOn === S.ui) return;
  toolsOn = S.ui;
  const code = S.py ? S.py.code : PY_EX.code, inp = S.py ? S.py.in : PY_EX.in;
  put($('#tools'), [['convert', 'conv', 'converter'], ['gates', 'gates', 'gates'], ['truth', 'truth', 'truth']].map(([id, k, f]) => `<section class="card tool" id="tool-${id}"><h2>${t(k + '_t')}</h2><p>${t(k + '_d')}</p><div class="fig" data-fig="${f}"></div></section>`).join('')
    + `<section class="card tool pyr" id="tool-python"><h2>${t('py_t')}</h2><p>${t('py_d')}</p><label class="fl" for="py-code">${t('l_code')}</label><textarea id="py-code" rows="11" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(code)}</textarea><label class="fl" for="py-in">${t('l_input')}</label><textarea id="py-in" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(inp)}</textarea><div class="row"><button class="btn" id="py-run">${t('run')}</button><button class="btn ghost" id="py-reset">${t('reset_ex')}</button><span id="py-status" role="status"></span></div><div class="con solo" id="py-out"><span class="lab">${t('l_output')}</span>${t('press_run')}</div></section>`
    + `<section class="card tool" id="tool-web"><h2>${t('web_t')}</h2><p>${t('web_d')}</p><div class="fig" data-fig="web"></div></section>`
    + `<section class="card tool" id="tool-terms"><h2>${t('terms_t')}</h2><p>${t('terms_d')}</p><label class="fl" for="term-q">${t('l_search')}</label><input type="search" id="term-q" placeholder="${esc(t('search_ph'))}" autocomplete="off"><div class="tw"><table class="terms stack"><thead><tr><th>English</th><th>Bahasa Melayu</th><th>${t('th_mean')}</th></tr></thead><tbody id="terms"></tbody></table></div><p class="small" id="term-n" role="status"></p></section>`, 'tools');
  const c = $('#py-code'), i = $('#py-in');
  const keep = () => { S.py = {code: c.value, in: i.value}; save(); };
  c.addEventListener('input', keep);
  i.addEventListener('input', keep);
  $('#py-reset').addEventListener('click', () => { c.value = PY_EX.code; i.value = PY_EX.in; keep(); });
  $('#py-run').addEventListener('click', async e => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const res = await PY.run(c.value, i.value.replace(/\n$/, ''), m => { $('#py-status').textContent = m; });
    $('#py-out').innerHTML = `<span class="lab">${t('l_output')}</span>${segHTML(res)}`;
    btn.disabled = false;
  });
  renderTerms('');
  $('#term-q').addEventListener('input', e => renderTerms(e.target.value));
}
function renderSyllabus() {
  $('#routes4').innerHTML = RK.map(k => `<article class="card rcard"><h2>${t('r_' + k)}</h2><p>${t('rc_' + k)}</p><dl><dt>${t('dl_lang')}</dt><dd>${t('rl_' + k)}</dd><dt>${t('dl_core')}</dt><dd>${t('rcore_' + k)}</dd></dl></article>`).join('');
  $('#courses').innerHTML = COURSES.map(c => `<article class="card course"><p class="inst">${esc(cBM('inst', c.inst))} · ${esc(cBM('levels', c.level))}</p><h3>${esc(c.code)} · ${esc(c.name)}</h3><p><b>${t('lang_label')}</b> ${esc(cBM('langs', c.lang))}</p><ul>${c.topics.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${c.next ? `<p>${esc(cBM('notes', c.next))}</p>` : ''}<p class="pl">${t('prep')}</p><div class="mchips">${c.prep.map(id => `<a class="mchip" href="#unit-${id}">${id} · ${esc(mTitle(MOD(id)))}</a>`).join('')}</div>${c.gap ? `<p class="gap">${esc(cBM('notes', c.gap))}</p>` : ''}</article>`).join('');
  $('#srcs').innerHTML = SOURCES.map(([x, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(x)}</a></li>`).join('');
  $('#u20p').innerHTML = UNI_TOPICS.map(x => `<li><b>${esc(S.ui === 'bm' ? x.bm : x.en)}</b><small>${t('u20_by')} ${esc(x.by)}</small><div class="mchips">${x.units.map(id => `<a class="mchip" href="#unit-${id}">${id} · ${esc(mTitle(MOD(id)))}</a>`).join('')}</div></li>`).join('');
  $('#u20t').innerHTML = `<thead><tr><th>${t('u20_rank')}</th><th>${t('u20_uni')}</th><th>${t('u20_course')}</th><th>${t('u20_status')}</th><th>${t('sources')}</th></tr></thead><tbody>${UNI20.map(x => `<tr><td data-l="${t('u20_rank')}">${esc(x.q)}</td><td data-l="${t('u20_uni')}">${esc(x.u)}</td><td data-l="${t('u20_course')}">${esc(x.c || t('u20_none'))}</td><td data-l="${t('u20_status')}"><span class="st st-${x.st}">${t('st_' + x.st)}</span></td><td data-l="${t('sources')}">${x.src ? `<a href="${esc(x.src)}" rel="noopener">${t('u20_src')}</a>` : '–'}</td></tr>`).join('')}</tbody>`;
}

// admin: the list comes from a server function that only answers the admin account; anyone else gets an error and never sees the tab
let ADMIN = null;
async function loadAdmin() {
  try { ADMIN = await sbf('/rest/v1/rpc/admin_users', { method: 'POST', body: '{}' }, await tok()); } catch (e) { ADMIN = null; }
  $('#nav-admin').hidden = !ADMIN;
}
async function renderAdmin() {
  if (!ADMIN) { location.hash = 'learn'; return; }
  const ago = d => { if (!d) return t('ad_never'); const m = Math.round((Date.now() - new Date(d)) / 6e4), f = new Intl.RelativeTimeFormat(S.ui === 'bm' ? 'ms' : 'en', {numeric: 'auto'}); return m < 60 ? f.format(-m, 'minute') : m < 2880 ? f.format(-Math.round(m / 60), 'hour') : f.format(-Math.round(m / 1440), 'day'); };
  const within = (d, h) => d && Date.now() - new Date(d) < h * 36e5;
  const tile = (n, k) => `<div><b class="num">${n}</b><span>${t(k)}</span></div>`;
  $('#ad').innerHTML = `<div class="ad-st">${tile(ADMIN.filter(u => within(u.last_active, 24)).length, 'ad_day')}${tile(ADMIN.filter(u => within(u.last_active, 168)).length, 'ad_week')}${tile(ADMIN.length, 'ad_all')}</div><p><button class="btn ghost" id="ad-re" type="button">${t('ad_refresh')}</button></p>
<div class="tw"><table class="terms stack ad-t"><thead><tr><th>${t('ad_name')}</th><th>${t('ad_email')}</th><th>${t('ad_last')}</th><th>XP</th><th>${t('st_lessons')}</th><th>${t('ad_joined')}</th><th></th></tr></thead><tbody>${ADMIN.map(u => `<tr><td data-l="${t('ad_name')}"><span class="ad-n"><i class="ad-on${within(u.last_active, 24) ? ' on' : ''}" aria-hidden="true"></i><span>${esc(u.name || '—')}${u.age ? ` (${esc(u.age)})` : ''}</span></span></td><td data-l="${t('ad_email')}">${esc(u.email || '—')}</td><td data-l="${t('ad_last')}">${esc(ago(u.last_active))}</td><td data-l="XP">${u.xp}</td><td data-l="${t('st_lessons')}">${u.lessons}/${TOTAL}</td><td data-l="${t('ad_joined')}">${esc(ago(u.created_at))}</td><td>${u.user_id === (AUTH && AUTH.uid) ? '' : `<button class="btn ghost ad-del" type="button" data-del="${esc(u.user_id)}" data-email="${esc(u.email || '')}">${t('ad_del')}</button>`}</td></tr>`).join('') || `<tr><td>${t('ad_none')}</td></tr>`}</tbody></table></div>`;
  $$('.ad-del', $('#ad')).forEach(b => b.addEventListener('click', async () => {
    if (!confirm(t('ad_del_q', {e: b.dataset.email || b.dataset.del}))) return; // the server also refuses the admin account
    b.disabled = true;
    try { await sbf('/rest/v1/rpc/admin_delete_user', { method: 'POST', body: JSON.stringify({ target: b.dataset.del }) }, await tok()); await loadAdmin(); renderAdmin(); } catch (e) { b.disabled = false; alert(t('ad_del_err')); }
  }));
  $('#ad-re').addEventListener('click', async e => { e.currentTarget.disabled = true; await loadAdmin(); renderAdmin(); });
}
function renderProfile() {
  const P = S.profile || {}, name = P.name || t('pr_guest'), nDone = MODULES.reduce((s, m) => s + doneIn(m), 0);
  const ini = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const tile = (n, k, ic, c) => `<div><span class="ti" style="color:${c}">${ic}</span><b class="num">${n}</b><span>${t(k)}</span></div>`;
  $('#pr').innerHTML = `<section class="card"><div class="pr-head"><span class="pr-av" aria-hidden="true">${esc(ini)}</span><div><h2>${esc(name)}</h2>${P.age ? `<p>${t('pr_age', {n: esc(P.age)})}</p>` : ''}${AUTH && AUTH.email ? `<p>${esc(AUTH.email)}</p>` : ''}<p>${t('route')}: <b>${t(S.route ? 'r_' + S.route : 'r_all')}</b></p><p>${t('code_lang')}: <b>${LANG[S.lang]}</b></p></div></div>
<div class="pr-row">${AUTH ? `<button class="btn ghost" id="pr-edit" type="button">${t('pr_edit')}</button><button class="btn ghost" id="pr-out" type="button">${t('acc_out')}</button>` : `<p class="small">${t('saved_local')}</p>`}</div></section>
<h2>${t('pr_stats')}</h2><div class="pr-st">${tile(LV(), 'st_lv', ICON.crown, '')}${tile(S.xp, 'st_xp', ICON.bolt, '')}${tile(streakNow(), 'st_streak', ICON.fire, '')}${tile(`${nDone}/${TOTAL}`, 'st_lessons', ICON.book, 'var(--sky)')}${tile(`${MODULES.filter(m => passed(m.id)).length}/${MODULES.length}`, 'st_quiz', ICON.trophy, 'var(--gold)')}${tile(`${PRACTICE.filter(p => S.solved[p.id]).length}/${PRACTICE.length}`, 'st_solved', ICON.check, 'var(--green-b)')}</div>
<section class="card"><h2>${t('pr_units')}</h2><ul class="pr-u">${routeMods().map(m => `<li><a href="#unit-${m.id}">${m.id} · ${esc(mTitle(m))}</a><span class="small">${doneIn(m)}/${m.lessons.length}${passed(m.id) ? ` · ${t('pr_quiz_ok')}` : ''}</span><span class="bar" aria-hidden="true"><i style="width:${Math.round(doneIn(m) / m.lessons.length * 100)}%"></i></span></li>`).join('')}</ul></section>`;
  if (AUTH) { $('#pr-edit').addEventListener('click', () => { profEdit = true; accUI(); }); $('#pr-out').addEventListener('click', logout); }
}

/* ---------- shell ---------- */
function stats() {
  $('#st-fire').innerHTML = `${ICON.fire}<b>${streakNow()}</b><span class="vh">${t('streak')}</span>`;
  $('#st-xp').innerHTML = `<span class="lvl-t">Lv ${LV()}</span>${ICON.bolt}<b>${S.xp}</b><span class="vh">XP</span>`;
  $('#st-hp').innerHTML = `${ICON.heart}<b>${S.lock > Date.now() ? 0 : 5}</b><span class="vh">${t('hearts')}</span>`; // a lesson starts with 5, or 0 while the 5-hour lock runs
}
function applyT() {
  document.documentElement.lang = S.ui === 'bm' ? 'ms' : 'en';
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-th]').forEach(el => { el.innerHTML = t(el.dataset.th); });
  $$('.uiseg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ui === S.ui));
  ses.setAttribute('aria-label', t('ses_label'));
  sndUI();
  stats();
  accUI(); // defined below; applyT only runs after boot reaches it
}
function setLang(l) {
  if (!['cpp', 'java', 'py'].includes(l)) return;
  S.lang = l; save();
  $$('.cb').forEach(fillCB);
  $$('[data-lang]').forEach(b => { if (b.closest('.seg')) b.setAttribute('aria-pressed', b.dataset.lang === l); });
  if (!$('#v-learn').hidden) renderLearn();
}
const VIEWS = ['learn', 'practice', 'tools', 'syllabus', 'profile', 'admin'];
let curView = '';
function show(name) {
  VIEWS.forEach(v => { $('#v-' + v).hidden = v !== name; });
  if (name !== curView) { const v = $('#v-' + name); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); curView = name; }
  $$('.side a').forEach(a => { if (a.dataset.tab === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
let booted = false;
function route() {
  stats(); // the hearts count can change when the lock runs out
  const h = location.hash.slice(1) || 'learn';
  let m, target = null, view = 'learn';
  if (h === 'daily' || h === 'review') { show('learn'); renderLearn(); openSession(h); return; }
  if ((m = /^(lesson|quiz)-(\d+)(?:-(\d+))?$/.exec(h)) && !isOpen(m[1], +m[2], +(m[3] || 0))) { location.replace('#unit-' + m[2]); return; } // a locked lesson sends you to its unit
  if (m) { show('learn'); renderLearn(); openSession(m[1], +m[2], +(m[3] || 0)); return; }
  if (SES) hideSession();
  if (h === 'practice' || /^prob-p\d+$/.test(h)) { view = 'practice'; if (h !== 'practice' && PRACTICE.some(p => 'prob-' + p.id === h)) { target = h; S.pf = 'All'; } }
  else if (h === 'tools' || /^tool-[a-z]+$/.test(h)) { view = 'tools'; if (h !== 'tools') target = h; }
  else if (h === 'syllabus' || h === 'profile' || (h === 'admin' && ADMIN)) view = h;
  else if ((m = /^(?:unit|module)-(\d+)$/.exec(h)) && MOD(+m[1])) target = 'unit-' + m[1];
  show(view);
  ({learn: renderLearn, practice: renderPractice, tools: renderTools, syllabus: renderSyllabus, profile: renderProfile, admin: renderAdmin})[view]();
  const el = target && document.getElementById(target);
  if (el) el.scrollIntoView();
  else { window.scrollTo({top: 0, behavior: 'instant'}); const h1 = $(`#v-${view} h1`); if (h1 && booted) h1.focus({preventScroll: true}); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!e.target.closest('.pop, .node')) closePop();
  if (!b) return;
  const cb = b.closest('.cb');
  if (b.id === 'b-sfx' || b.id === 'b-mus') { const k = b.id === 'b-sfx' ? 'sfx' : 'music'; S[k] = !S[k]; save(); sndUI(); if (k === 'music') { if (S.music) startMusic(); else stopMusic(); } else if (S.sfx) sfx('ok'); }
  else if (b.dataset.ui) { S.ui = b.dataset.ui; save(); toolsOn = ''; applyT(); route(); }
  else if (b.dataset.lang) setLang(b.dataset.lang);
  else if (b.dataset.l) setLang(b.dataset.l);
  else if (b.dataset.act === 'copy') copyCode(cb, b);
  else if (b.dataset.act === 'run') runBlock(cb, b);
  else if (b.dataset.act === 'open') { const d = CBM.get(+cb.dataset.cb); S.py = {code: d.code.py, in: stdinOf(runOf(d.opt, 'py'))}; save(); toolsOn = ''; closeSession(); location.hash = 'tool-python'; }
  else if (b.dataset.guide) { const x = $('#ug-' + b.dataset.guide); x.hidden = !x.hidden; b.setAttribute('aria-expanded', !x.hidden); }
  else if (b.dataset.pop) togglePop(b);
  else if (b.dataset.pf) { S.pf = b.dataset.pf; save(); renderPractice(); }
  else if (b.matches('.opt, .wchip, .chipc')) pick(b);
});
document.addEventListener('change', e => {
  const x = e.target;
  if (!x.dataset.solved) return;
  const id = x.dataset.solved, first = !(id in S.solved); // XP only the first time, not on every re-tick
  S.solved[id] = x.checked ? 1 : 0;
  if (x.checked && first) addXP(15);
  save();
  x.closest('.prob').classList.toggle('done', x.checked);
});
window.addEventListener('hashchange', route);
const tEn = k => T.en[k]; // sign-in screens are always English
const GATE = true; // sign-in required before the app shows (UI gate only; the lessons are still in the page source)
let pulled = false; // the profile screen waits for the cloud copy, so a returning user on a new device is not asked again
let profEdit = false; // opened from the profile page to change name or age
const needProf = () => profEdit || (GATE && AUTH && pulled && !(S.profile && S.profile.name && S.profile.age && S.profile.route));
const accUI = () => {
  $('#b-acc span').textContent = t(AUTH ? 'acc_out' : 'acc_in');
  const g = $('#gate'), on = GATE && !AUTH, pf = needProf(), ib = on && !introSeen;
  $('#intro').hidden = !ib; g.inert = ib; if (ib) introUI(); // first visit: Cil's intro comes before the sign-in screen
  const pw = $('#prof').hidden; $('#prof').hidden = !pf; if (pf && pw) { const P = S.profile || {}; if (P.age) profAge = +P.age; requestAnimationFrame(() => ageSet(profAge, 'jump')); $('#prof-n').value = P.name || ((AUTH && AUTH.email) || '').split('@')[0].replace(/[^A-Za-z]+/g, ' ').trim().replace(/\b\w/g, c => c.toUpperCase()).slice(0, 40); $('#prof-h').textContent = profEdit ? 'Edit your profile' : 'Set up your account'; $('#prof-go').textContent = profEdit ? 'Save' : 'Start learning'; $('#prof-x').textContent = profEdit ? 'Cancel' : 'Use another account'; profRoute = P.route || ''; $('#prof-r').innerHTML = ['all', ...RK].map(k => `<button type="button" class="chip" data-pr="${k}" aria-pressed="${profRoute === k}"${routeLocked() && k !== P.route ? ' disabled' : ''}>${t(k === 'all' ? 'r_all' : 'r_' + k)}</button>`).join(''); $('#prof-n').focus(); }
  if (on) { $('#gate-h').textContent = tEn('gate_h'); $('#gate-p').textContent = tEn('gate_p'); $('#gate-g span').textContent = tEn('gate_g'); $('#gate-e').textContent = tEn('gate_e'); }
  g.hidden = !on; $('.shell').inert = $('.side').inert = on || pf;
};
// intro: three short screens, shown once per device before sign-in
const INTRO = ['in1', 'in2', 'in3'], INTRO_MOOD = ['hai', 'think', 'raikan'];
let introI = 0, introSeen = false;
try { introSeen = localStorage.getItem('jomkod-intro') === '1'; } catch (e) { /* storage blocked: the intro shows each visit */ }
function introUI() {
  const k = INTRO[introI], last = introI === INTRO.length - 1;
  $('#in-k').innerHTML = mascot(INTRO_MOOD[introI]);
  $('#in-h').textContent = t(k + '_h'); $('#in-p').innerHTML = stream(t(k + '_p'), 500);
  $('#in-d').innerHTML = INTRO.map((_, i) => `<i${i === introI ? ' class="on"' : ''}></i>`).join('');
  $('#in-go').textContent = t(last ? 'in_go' : 'in_next'); $('#in-skip').textContent = t('in_skip'); $('#in-skip').hidden = last;
}
const introDone = () => { introSeen = true; try { localStorage.setItem('jomkod-intro', '1'); } catch (e) { /* ignore */ } accUI(); };
$('#in-go').addEventListener('click', () => { if (introI < INTRO.length - 1) { introI++; introUI(); $('#in-h').focus(); } else introDone(); });
$('#in-skip').addEventListener('click', introDone);
$('#gate-g').addEventListener('click', () => { location.assign(SB + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + location.pathname)); });
$('#gate-e').addEventListener('click', () => accOpen());
// age ruler: a sideways scroll of ticks, 13 to 60; the tick under the pin is the value
const AGE0 = 13, AGE1 = 60, TICK = 18;
let profAge = 17;
const ageSet = (v, scroll) => {
  profAge = Math.max(AGE0, Math.min(AGE1, v));
  $('#prof-av').textContent = profAge;
  const r = $('#prof-a'); r.setAttribute('aria-valuenow', profAge); r.setAttribute('aria-valuetext', profAge + ' years old');
  if (scroll) r.scrollTo({left: (profAge - AGE0) * TICK, behavior: scroll === 'jump' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
};
$('#prof-t').innerHTML = Array.from({length: AGE1 - AGE0 + 1}, (_, k) => { const v = AGE0 + k, mj = v % 5 === 0; return `<button type="button" tabindex="-1" class="pf-tick${mj ? ' mj' : ''}" data-age="${v}" aria-label="${v}"><i></i>${mj ? `<small>${v}</small>` : ''}</button>`; }).join('');
let ageRAF = 0;
$('#prof-a').addEventListener('scroll', () => { cancelAnimationFrame(ageRAF); ageRAF = requestAnimationFrame(() => ageSet(Math.round($('#prof-a').scrollLeft / TICK) + AGE0)); });
$('#prof-a').addEventListener('click', e => { const b = e.target.closest('[data-age]'); if (b) ageSet(+b.dataset.age, true); });
$('#prof-a').addEventListener('keydown', e => {
  const d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5}[e.key];
  if (d) { e.preventDefault(); ageSet(profAge + d, true); } else if (e.key === 'Home') { e.preventDefault(); ageSet(AGE0, true); } else if (e.key === 'End') { e.preventDefault(); ageSet(AGE1, true); }
});
$('#prof-a').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('#prof-a').scrollLeft += e.deltaY; } }, {passive: false});
let profRoute = '';
$('#prof-r').addEventListener('click', e => { const b = e.target.closest('[data-pr]'); if (!b) return; profRoute = b.dataset.pr; $$('#prof-r [data-pr]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('#prof-f').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#prof-n').value.replace(/\s+/g, ' ').trim(), age = String(profAge);
  if (name.length < 2) { $('#prof-m').textContent = 'Please enter your name.'; $('#prof-n').focus(); return; }
  if (!profRoute) { $('#prof-m').textContent = 'Please choose where you are studying.'; $('#prof-r button').focus(); return; }
    $('#prof-m').textContent = '';
  if (routeLocked() && profRoute !== S.profile.route) profRoute = S.profile.route;
  S.profile = {name: name.slice(0, 40), age, route: profRoute};
  S.route = profRoute === 'all' ? '' : profRoute; if (ROUTES[S.route]) S.lang = ROUTES[S.route].lang;
  save(); push.flush();
  profEdit = false; accUI(); route();
});
const accOpen = () => {
  $('#acc-h').textContent = tEn('acc_h'); $('#acc-p').textContent = tEn('acc_p'); $('#acc-l').textContent = tEn('acc_email'); $('#acc-go').textContent = tEn('acc_send'); $('#acc-x').textContent = tEn('acc_close'); $('#acc-m').textContent = '';
  $('#acc').showModal(); $('#acc-e').focus();
};
const logout = async () => { profEdit = false; ADMIN = null; $('#nav-admin').hidden = true; await push.flush(); setAuth(null); Object.assign(S, { done: {}, quiz: {}, solved: {}, xp: 0, streak: 0, day: '', daily: '', miss: {}, profile: null, lock: 0, owner: '' }); save(); pulled = false; applyT(); route(); };
$('#prof-x').addEventListener('click', () => { if (profEdit) { profEdit = false; accUI(); } else logout(); });
$('#b-acc').addEventListener('click', () => { if (AUTH) logout(); else accOpen(); });
$('#acc-x').addEventListener('click', () => $('#acc').close());
$('#acc-f').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('#acc-m'); m.textContent = '…';
  try {
    await sbf('/auth/v1/otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { method: 'POST', body: JSON.stringify({ email: $('#acc-e').value.trim(), create_user: true }) });
    m.textContent = tEn('acc_sent');
  } catch (err) { m.textContent = tEn('acc_err'); }
});
$$('[data-mz]').forEach(el => { el.innerHTML = mascot(el.dataset.mz); }); // Cil in the logo, sign-in, setup and quit screens
applyT();
route();
if (AUTH) (async () => { if (!AUTH.uid) { try { const u = await sbf('/auth/v1/user', {}, AUTH.at); AUTH.uid = u.id; AUTH.email = u.email; setAuth(AUTH); } catch (e) { setAuth(null); accUI(); return; } } await pull(); pulled = true; accUI(); await loadAdmin(); route(); stats(); })();
// app-open splash: once per browser session, Cil pops up and types the name; it closes itself, or sooner on a tap or a key
let seen = true; try { seen = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', 1); } catch (e) { /* storage blocked: skip it */ }
if (!seen && !RM && !navigator.webdriver) {
  const d = document.createElement('div'); d.className = 'intro'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = mascot('hai') + `<p class="intro-w">${[...'JomKod'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}<i></i></p>`;
  const close = () => { d.classList.add('out'); setTimeout(() => d.remove(), 300); removeEventListener('keydown', close); };
  d.onclick = close; addEventListener('keydown', close); setTimeout(close, 1900);
  document.body.append(d);
}
booted = true;
}
