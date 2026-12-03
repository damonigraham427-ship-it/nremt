const params = new URLSearchParams(location.search);
const file = params.get('exam');
const wantMode = params.get('mode');
const topicParam = params.get('topic');
const tierParam = params.get('tier');
// This exam's own Notepad / Quality pads
document.querySelectorAll('a[href="notepad.html"]').forEach(function (a) { a.href = 'notepad.html?exam=' + encodeURIComponent(file); });
document.querySelectorAll('a[href="quality.html"]').forEach(function (a) { a.href = 'quality.html?exam=' + encodeURIComponent(file); });
let storageKey = file;
let isRedund = false;
let isCoverage = false;
let isMeta = false;
let isMeta10 = false;
let exam, examTitle = file, idx = 0, score = 0;
const answers = [];
let lastMissed = [];
let lastFlagged = [];
let lastQuality = [];
let lastResearch = [];
const flagged = new Set();
const quality = new Set();
const research = new Set();
let entry = null;
let runOrder = null;
// Time tracker: ACTIVE time only (changed Nov 24, 2026). 'secs' banks
// active seconds: the clock runs only while the page is in front AND the
// user has interacted within the last 2 minutes. Switching away pauses it
// at once; 2 idle minutes pause it until the next tap or key. Every
// progress save carries the accumulated 'secs' so far; a finished attempt
// records the total.
let bankedSecs = 0;
let activeSecs = 0;
let lastTick = Date.now();
let lastInteract = Date.now();
let inFront = true;
function activeTick() {
  const now = Date.now();
  if (inFront && !document.hidden && now - lastInteract < 120000) {
    activeSecs += (now - lastTick) / 1000;
  }
  lastTick = now;
}
function resetSegment() {
  activeSecs = 0;
  lastTick = Date.now();
  lastInteract = Date.now();
}
setInterval(activeTick, 1000);
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
  document.addEventListener(ev, function () { lastInteract = Date.now(); }, { passive: true });
});
document.addEventListener('visibilitychange', function () { if (!document.hidden) lastInteract = Date.now(); activeTick(); });
window.addEventListener('blur', function () { activeTick(); inFront = false; });
window.addEventListener('focus', function () { inFront = true; lastInteract = Date.now(); lastTick = Date.now(); });
function elapsedSecs() { activeTick(); return Math.round(bankedSecs + activeSecs); }

function buildMetaQuestions(pool) {
  const N = pool.length;
  const bands = [];
  for (let b = 0; b < 20; b++) bands.push([Math.floor(b * N / 20), Math.floor((b + 1) * N / 20)]);
  const tier = b => (b * 5 + 1) + '\u2013' + ((b + 1) * 5) + '%';
  const ans = i => pool[i].choices[pool[i].answer];
  const isFrac = /as a (percentage|decimal)/.test(pool[0].question);
  function neighbors(b) {
    const out = [];
    [b - 1, b + 1, b - 2, b + 2, b - 3, b + 3, b - 4, b + 4].forEach(x => { if (x >= 0 && x < 20 && !out.includes(x)) out.push(x); });
    return out.slice(0, 3);
  }
  function place(list, seed) {
    const pos = ((seed * 7 + 3) % 4 + 4) % 4;
    const arr = list.slice(1);
    arr.splice(pos, 0, list[0]);
    return { choices: arr, answer: pos };
  }
  function fracOf(i) { const m = pool[i].question.match(/(\d+)\/(\d+)/); return m ? [m[1], m[2]] : null; }
  function pctAnswerOf(k, den) {
    for (let i = 0; i < N; i++) {
      if (pool[i].question === 'What is ' + k + '/' + den + ' as a percentage?') return ans(i);
    }
    return '';
  }
  function rangeStr(b) {
    const lo = bands[b][0], hi = bands[b][1];
    if (isFrac) {
      const f1 = fracOf(lo), f2 = fracOf(hi - 1);
      return f1[0] === f2[0] ? f1[0] + '/' + f1[1] : f1[0] + '/' + f1[1] + ' \u2013 ' + f2[0] + '/' + f2[1];
    }
    const a = ans(lo), c = ans(hi - 1);
    return a === c ? a : a + ' \u2013 ' + c;
  }
  const out = [];
  for (let b = 0; b < 20; b++) {
    const lo = bands[b][0], hi = bands[b][1];
    const nb = neighbors(b);
    if (b % 2 === 0) {
      const p = place([rangeStr(b)].concat(nb.map(rangeStr)), b);
      let expl;
      if (isFrac) {
        const f1 = fracOf(lo), f2 = fracOf(hi - 1);
        expl = 'The ' + tier(b) + ' tier runs from ' + f1[0] + '/' + f1[1] + ' (' + pctAnswerOf(f1[0], f1[1]) + ') to ' + f2[0] + '/' + f2[1] + ' (' + pctAnswerOf(f2[0], f2[1]) + ').';
      } else {
        expl = 'The ' + tier(b) + ' tier runs from "' + pool[lo].question + '" (' + ans(lo) + ') to "' + pool[hi - 1].question + '" (' + ans(hi - 1) + ').';
      }
      out.push({ question: (isFrac ? 'Which fractions sit in the ' : 'Which answer range falls in the ') + tier(b) + ' tier?',
                 choices: p.choices, answer: p.answer, explanation: expl, source: 'Meta \u2014 tiers' });
    } else {
      const m = lo + Math.floor((hi - lo) / 2);
      const p = place([tier(b)].concat(nb.map(tier)), b);
      let qtext, expl;
      if (isFrac) {
        const f = fracOf(m);
        qtext = f[0] + '/' + f[1] + ' (' + pctAnswerOf(f[0], f[1]) + ') falls in which tier?';
        expl = f[0] + '/' + f[1] + ' is entry ' + (m + 1) + ' of ' + N + ', inside the ' + tier(b) + ' tier.';
      } else {
        qtext = ans(m) + ' is an answer in which tier?';
        expl = ans(m) + ' answers "' + pool[m].question + '" \u2014 entry ' + (m + 1) + ' of ' + N + ', inside the ' + tier(b) + ' tier.';
      }
      out.push({ question: qtext, choices: p.choices, answer: p.answer, explanation: expl, source: 'Meta \u2014 tiers' });
    }
  }
  return out;
}

function buildBlockQuestions(pool) {
  const N = pool.length;
  const blocks = [];
  for (let k = 0; k < 10; k++) blocks.push([Math.floor(k * N / 10), Math.floor((k + 1) * N / 10)]);
  const label = k => (k * 10 + 1) + '\u2013' + ((k + 1) * 10) + '%';
  const ans = i => pool[i].choices[pool[i].answer];
  const isFrac = /as a (percentage|decimal)/.test(pool[0].question);
  function neighbors(k) {
    const out = [];
    [k - 1, k + 1, k - 2, k + 2, k - 3, k + 3].forEach(x => { if (x >= 0 && x < 10 && !out.includes(x)) out.push(x); });
    return out.slice(0, 3);
  }
  function place(list, seed) {
    const pos = ((seed * 7 + 3) % 4 + 4) % 4;
    const arr = list.slice(1);
    arr.splice(pos, 0, list[0]);
    return { choices: arr, answer: pos };
  }
  function fracOf(i) { const m = pool[i].question.match(/(\d+)\/(\d+)/); return m ? [m[1], m[2]] : null; }
  function pctAnswerOf(k, den) {
    for (let i = 0; i < N; i++) {
      if (pool[i].question === 'What is ' + k + '/' + den + ' as a percentage?') return ans(i);
    }
    return '';
  }
  function rangeStr(k) {
    const lo = blocks[k][0], hi = blocks[k][1];
    if (isFrac) {
      const f1 = fracOf(lo), f2 = fracOf(hi - 1);
      return f1[0] === f2[0] ? f1[0] + '/' + f1[1] : f1[0] + '/' + f1[1] + ' \u2013 ' + f2[0] + '/' + f2[1];
    }
    const a = ans(lo), c = ans(hi - 1);
    return a === c ? a : a + ' \u2013 ' + c;
  }
  const out = [];
  for (let k = 0; k < 10; k++) {
    const lo = blocks[k][0], hi = blocks[k][1];
    const nb = neighbors(k);
    if (k % 2 === 0) {
      const p = place([rangeStr(k)].concat(nb.map(rangeStr)), k);
      let expl;
      if (isFrac) {
        const f1 = fracOf(lo), f2 = fracOf(hi - 1);
        expl = 'The ' + label(k) + ' block runs from ' + f1[0] + '/' + f1[1] + ' (' + pctAnswerOf(f1[0], f1[1]) + ') to ' + f2[0] + '/' + f2[1] + ' (' + pctAnswerOf(f2[0], f2[1]) + ').';
      } else {
        expl = 'The ' + label(k) + ' block runs from "' + pool[lo].question + '" (' + ans(lo) + ') to "' + pool[hi - 1].question + '" (' + ans(hi - 1) + ').';
      }
      out.push({ question: (isFrac ? 'Which fractions sit in the ' : 'Which answer range falls in the ') + label(k) + ' block?',
                 choices: p.choices, answer: p.answer, explanation: expl, source: 'Meta 10 \u2014 blocks' });
    } else {
      const m = lo + Math.floor((hi - lo) / 2);
      const p = place([label(k)].concat(nb.map(label)), k);
      let qtext, expl;
      if (isFrac) {
        const f = fracOf(m);
        qtext = f[0] + '/' + f[1] + ' (' + pctAnswerOf(f[0], f[1]) + ') falls in which 10% block?';
        expl = f[0] + '/' + f[1] + ' is entry ' + (m + 1) + ' of ' + N + ', inside the ' + label(k) + ' block.';
      } else {
        qtext = ans(m) + ' is an answer in which 10% block?';
        expl = ans(m) + ' answers "' + pool[m].question + '" \u2014 entry ' + (m + 1) + ' of ' + N + ', inside the ' + label(k) + ' block.';
      }
      out.push({ question: qtext, choices: p.choices, answer: p.answer, explanation: expl, source: 'Meta 10 \u2014 blocks' });
    }
  }
  return out;
}

function shuffleIdx(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// Population run (NREMT hub, Damoni, Nov 26, 2026): a virtual exam whose
// questions were collected by population.js from many sets — new questions
// and his ★ / ⚑ marks. Each question carries srcFile/srcIdx so finish()
// can write the answers back into the source sets.
const isPopulation = file === '__population__';
const populationManifest = isPopulation ? (() => { try { return JSON.parse(localStorage.getItem('populationRun') || 'null'); } catch (e) { return null; } })() : null;

Promise.all([
  fetch('index.json', { cache: 'no-store' }).then(r => r.json()).catch(() => null),
  isPopulation ? Promise.resolve(populationManifest) : fetch(file, { cache: 'no-store' }).then(r => r.json())
]).then(([idxData, data]) => {
  entry = ((idxData && idxData.exams) || []).find(e => e.file === file) || null;
  if (entry) examTitle = entry.title;
  if (isPopulation) examTitle = (data && data.title) || 'Population \u2014 new & marked';
  // Back links return to this exam's own subject page, not the top-level
  // list (Damoni, Nov 23, 2026): NREMT -> its chapter circle, the number
  // series -> their circle pages, anything else -> its subject exam list.
  if (entry) {
    let back = 'exams.html';
    if (entry.category === 'NREMT') back = 'topics.html?ch=' + encodeURIComponent(entry.chapter);
    else if (entry.category === '60 Minutes') back = 'hour-topics.html';
    else if (entry.category === 'Fraction Bases') back = 'fraction-topics.html';
    else back = 'exams.html?cat=' + encodeURIComponent(entry.category || 'General') +
      (entry.chapter !== undefined ? '&ch=' + encodeURIComponent(entry.chapter) : '');
    document.querySelectorAll('a[href="exams.html"]').forEach(a => { a.href = back; });
  }
  document.getElementById('exam-title').textContent = examTitle;
  exam = data;
  if (data.title) { examTitle = data.title; document.getElementById('exam-title').textContent = examTitle; }
  const pool = data.questions;
  const isTopic = !!(topicParam && pool.some(q => q.topic === topicParam));
  if (isTopic) {
    storageKey = file + '#topic:' + topicParam;
    examTitle = examTitle + ' \u2014 Topic: ' + topicParam;
    document.getElementById('exam-title').textContent = examTitle;
  }
  // Hour series tier run: &tier=<0-19> runs every question in that 5% tier
  // of the pool (same bands as Meta/Coverage), keyed file#tier:<b> like
  // topic runs are keyed file#topic:<name>.
  const tierB = (tierParam !== null && /^\d+$/.test(tierParam) && +tierParam < 20 && entry && entry.draw) ? +tierParam : -1;
  const isTier = tierB >= 0 && !isTopic;
  if (isTier) {
    storageKey = file + '#tier:' + tierB;
    examTitle = examTitle + ' \u2014 Tier ' + (tierB * 5 + 1) + '\u2013' + ((tierB + 1) * 5) + '%';
    document.getElementById('exam-title').textContent = examTitle;
  }
  isRedund = !!(wantMode === 'redundancy' && entry && Array.isArray(entry.redundancy) && entry.redundancy.length);
  isCoverage = !!(wantMode === 'coverage' && entry && entry.draw);
  isMeta = !!(wantMode === 'meta' && entry && entry.draw);
  isMeta10 = !!(wantMode === 'meta10' && entry && entry.draw);
  if (isMeta10) {
    storageKey = file + '#meta10';
    examTitle = examTitle + ' \u2014 Meta 10';
    document.getElementById('exam-title').textContent = examTitle;
  } else if (isMeta) {
    storageKey = file + '#meta';
    examTitle = examTitle + ' \u2014 Meta';
    document.getElementById('exam-title').textContent = examTitle;
  } else if (isRedund) {
    storageKey = file + '#redundancy';
    examTitle = examTitle + ' \u2014 Redundancy';
    document.getElementById('exam-title').textContent = examTitle;
  } else if (isCoverage) {
    storageKey = file + '#coverage';
    examTitle = examTitle + ' \u2014 Coverage';
    document.getElementById('exam-title').textContent = examTitle;
  }
  try {
    const all = JSON.parse(localStorage.getItem(PKEY) || '{}');
    const p = all[storageKey];
    if (isTopic) {
      const tqs = pool.filter(q => q.topic === topicParam);
      exam = Object.assign({}, data, { questions: tqs });
      if (p && p.total === tqs.length && p.idx < tqs.length) {
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
      }
    } else if (isTier) {
      const lo = Math.floor(tierB * pool.length / 20);
      const hi = Math.floor((tierB + 1) * pool.length / 20);
      const tqs = pool.slice(lo, hi);
      exam = Object.assign({}, data, { questions: tqs });
      if (p && p.total === tqs.length && p.idx < tqs.length) {
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
      }
    } else if (isMeta10) {
      const blockQs = buildBlockQuestions(pool);
      let restored = false;
      if (p && Array.isArray(p.order) && p.order.length === blockQs.length && p.total === blockQs.length &&
          p.order.every(i => i >= 0 && i < blockQs.length) && p.idx < blockQs.length) {
        runOrder = p.order;
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
        restored = true;
      }
      if (!restored) runOrder = shuffleIdx(blockQs.length);
      exam = Object.assign({}, data, { questions: runOrder.map(i => blockQs[i]) });
    } else if (isMeta) {
      const metaQs = buildMetaQuestions(pool);
      let restored = false;
      if (p && Array.isArray(p.order) && p.order.length === metaQs.length && p.total === metaQs.length &&
          p.order.every(i => i >= 0 && i < metaQs.length) && p.idx < metaQs.length) {
        runOrder = p.order;
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
        restored = true;
      }
      if (!restored) runOrder = shuffleIdx(metaQs.length);
      exam = Object.assign({}, data, { questions: runOrder.map(i => metaQs[i]) });
    } else if (isRedund) {
      const picks = entry.redundancy.filter(i => i >= 0 && i < pool.length);
      const drawN = picks.length;
      let restored = false;
      if (p && Array.isArray(p.order) && p.order.length === drawN && p.total === drawN &&
          p.order.every(i => picks.indexOf(i) !== -1) && p.idx < drawN) {
        runOrder = p.order;
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
        restored = true;
      }
      if (!restored) runOrder = shuffleIdx(drawN).map(i => picks[i]);
      exam = Object.assign({}, data, { questions: runOrder.map(i => pool[i]) });
    } else if (isCoverage) {
      const drawN = Math.min(20, pool.length);
      let restored = false;
      if (p && Array.isArray(p.order) && p.order.length === drawN && p.total === drawN &&
          p.order.every(i => i >= 0 && i < pool.length) && p.idx < drawN) {
        runOrder = p.order;
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
        restored = true;
      }
      if (!restored) {
        const picks = [];
        for (let b = 0; b < drawN; b++) {
          const lo = Math.floor(b * pool.length / drawN);
          const hi = Math.floor((b + 1) * pool.length / drawN);
          picks.push(lo + Math.floor(Math.random() * Math.max(1, hi - lo)));
        }
        runOrder = shuffleIdx(picks.length).map(i => picks[i]);
      }
      exam = Object.assign({}, data, { questions: runOrder.map(i => pool[i]) });
    } else if (entry && entry.draw) {
      const drawN = Math.min(entry.draw, pool.length);
      let restored = false;
      if (p && Array.isArray(p.order) && p.order.length === drawN && p.total === drawN &&
          p.order.every(i => i >= 0 && i < pool.length) && p.idx < drawN) {
        runOrder = p.order;
        idx = p.idx; score = p.score || 0;
        bankedSecs = p.secs || 0;
        (p.answers || []).forEach((a, i) => { answers[i] = a; });
        (p.flagged || []).forEach(i => flagged.add(i));
        (p.quality || []).forEach(i => quality.add(i));
        (p.research || []).forEach(i => research.add(i));
        restored = true;
      }
      if (!restored) runOrder = shuffleIdx(pool.length).slice(0, drawN);
      exam = Object.assign({}, data, { questions: runOrder.map(i => pool[i]) });
    } else if (p && p.total === pool.length && p.idx < pool.length) {
      idx = p.idx; score = p.score || 0;
      bankedSecs = p.secs || 0;
      (p.answers || []).forEach((a, i) => { answers[i] = a; });
      (p.flagged || []).forEach(i => flagged.add(i));
      (p.quality || []).forEach(i => quality.add(i));
      (p.research || []).forEach(i => research.add(i));
    }
  } catch (e) { /* no saved progress */ }
  resetSegment();
  show();
  renderAnswered();
});

function refreshFlagBtn() {
  const btn = document.getElementById('flag-btn');
  if (!btn) return;
  const on = flagged.has(idx);
  btn.textContent = on ? '\u2605 Flagged: needs more work' : '\u2606 Needs more work';
  btn.classList.toggle('flagged-on', on);
}

function refreshResearchBtn() {
  const btn = document.getElementById('research-btn');
  if (!btn) return;
  const on = research.has(idx);
  btn.textContent = on ? '\uD83D\uDD0E Marked for further research' : '\uD83D\uDD0E Further research';
  btn.classList.toggle('research-on', on);
}

function refreshQualityBtn() {
  const btn = document.getElementById('quality-btn');
  if (!btn) return;
  const on = quality.has(idx);
  btn.textContent = on ? '\u2691 In quality review' : '\u2691 Quality review';
  btn.classList.toggle('quality-on', on);
}

const PKEY = 'examProgress';
// Live marks: snapshots of flagged / quality / missed-so-far questions,
// saved on every progress save so the Notepad / Quality pads can show them
// mid-run — Damoni may stop a test early to comment, then come back.
// (Pads used to read only finished attempts from examHistory.)
function buildLive() {
  function snap(i, extra) {
    const q = exam.questions[i];
    const o = { n: i + 1, question: q.question, source: q.source || '', correct: q.choices[q.answer], explanation: q.explanation || '' };
    if (extra) Object.assign(o, extra);
    return o;
  }
  function marked(set) {
    return [...set].sort((a, b) => a - b).map(i => snap(i, { result: answers[i] === exam.questions[i].answer ? 'answered correctly' : 'answered incorrectly' }));
  }
  const missedQs = [];
  exam.questions.forEach((q, i) => {
    if (answers[i] !== undefined && answers[i] !== q.answer) missedQs.push(snap(i, { your: q.choices[answers[i]] }));
  });
  return { title: examTitle, flaggedQs: marked(flagged), qualityQs: marked(quality), researchQs: [...research].sort((a, b) => a - b).map(i => snap(i, { topic: exam.questions[i].topic || '', result: answers[i] === exam.questions[i].answer ? 'answered correctly' : 'answered incorrectly' })), missedQs: missedQs };
}
function saveProgress() {
  try {
    const all = JSON.parse(localStorage.getItem(PKEY) || '{}');
    const rec = { idx: idx, answers: answers, flagged: [...flagged], quality: [...quality], research: [...research], score: score, total: exam.questions.length, ts: Date.now(), secs: elapsedSecs(), live: buildLive() };
    if (runOrder) rec.order = runOrder;
    all[storageKey] = rec;
    try { localStorage.setItem(PKEY, JSON.stringify(all)); }
    catch (e2) {
      const slim = {}; slim[storageKey] = rec;
      try { localStorage.setItem(PKEY, JSON.stringify(slim)); } catch (e3) { /* storage unavailable */ }
    }
  } catch (e) { /* storage unavailable */ }
}
function clearProgress() {
  try {
    const all = JSON.parse(localStorage.getItem(PKEY) || '{}');
    delete all[storageKey];
    localStorage.setItem(PKEY, JSON.stringify(all));
  } catch (e) { /* storage unavailable */ }
}
function renderAnswered() {
  const q = exam.questions[idx];
  const picked = answers[idx];
  if (picked === undefined) return;
  document.querySelectorAll('button.choice').forEach((b, i) => {
    b.disabled = true;
    if (i === picked) b.className += picked === q.answer ? ' correct' : ' wrong';
  });
  document.getElementById('feedback').textContent =
    (picked === q.answer ? 'Correct. ' : 'Wrong. Answer: ' + q.choices[q.answer] + '. ') + (q.explanation || '');
  document.getElementById('next-btn').hidden = false;
}

function show() {
  const q = exam.questions[idx];
  document.getElementById('progress').textContent = 'Question ' + (idx + 1) + ' of ' + exam.questions.length;
  document.getElementById('question-text').textContent = q.question;
  document.getElementById('source-line').textContent = q.source ? 'Deck: ' + q.source : '';
  const tb = document.getElementById('topic-bar');
  if (tb) {
    if (q.topic) { tb.hidden = false; tb.textContent = 'Topic: ' + q.topic + (entry && entry.chapter ? ' \u00B7 Chapter ' + entry.chapter : ''); }
    else tb.hidden = true;
  }
  document.getElementById('feedback').textContent = '';
  // Next is ALWAYS visible (Damoni, Dec 3, 2026): he can skip a
  // question without answering it. A skipped question stays
  // unanswered in the run's record and scores as not correct, the
  // same rule "Done with this slice" already uses.
  document.getElementById('next-btn').hidden = false;
  document.getElementById('back-btn').hidden = idx === 0;
  refreshFlagBtn();
  refreshQualityBtn();
  refreshResearchBtn();
  refreshSliceBtn();
  const qp = document.getElementById('quality-panel');
  if (qp) qp.hidden = true;
  const rp = document.getElementById('research-panel');
  if (rp) rp.hidden = true;
  const box = document.getElementById('choices');
  box.innerHTML = '';
  q.choices.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'choice';
    b.textContent = c;
    b.onclick = () => pick(i, b);
    box.appendChild(b);
  });
}

function pick(i, btn) {
  const q = exam.questions[idx];
  answers[idx] = i;
  document.querySelectorAll('button.choice').forEach(b => b.disabled = true);
  const right = i === q.answer;
  if (right) score++;
  btn.className += right ? ' correct' : ' wrong';
  document.getElementById('feedback').textContent =
    (right ? 'Correct. ' : 'Wrong. Answer: ' + q.choices[q.answer] + '. ') + (q.explanation || '');
  document.getElementById('next-btn').hidden = false;
  saveProgress();
}

function finish() {
  clearProgress();
  document.getElementById('question-box').hidden = true;
  document.getElementById('progress').textContent = '';
  document.getElementById('result-box').hidden = false;
  document.getElementById('score').textContent = 'Score: ' + score + ' of ' + exam.questions.length;
  // Back to the topic set list (Damoni, Dec 2, 2026): a finished run's
  // way forward is the Baseline book, opened at the chapter he tested
  // with the tested topic's row in view — not a dead-end results page.
  var toList = document.getElementById('to-list-btn');
  if (toList) {
    var chM = /(?:^|[^0-9])ch(\d+)/.exec(file || '');
    var listUrl = 'topics.html?form=exam' + (chM ? '&open=' + chM[1] : '') + (topicParam ? '&topic=' + encodeURIComponent(topicParam) : '') + (chM ? '#ch' + chM[1] : '');
    toList.onclick = function () { location.href = listUrl; };
  }

  lastMissed = [];
  exam.questions.forEach((q, i) => {
    if (answers[i] !== q.answer) {
      lastMissed.push({
        n: i + 1,
        question: q.question,
        source: q.source || '',
        your: answers[i] === undefined ? '(no answer)' : q.choices[answers[i]],
        correct: q.choices[q.answer],
        explanation: q.explanation || ''
      });
    }
  });

  const list = document.getElementById('missed-list');
  list.innerHTML = '';
  lastMissed.forEach(m => {
    const li = document.createElement('li');
    li.textContent = m.question + ' — Your answer: ' + m.your + ' · Correct: ' + m.correct + (m.source ? ' · Deck: ' + m.source : '') + (m.explanation ? ' · ' + m.explanation : '');
    list.appendChild(li);
  });
  document.getElementById('no-missed').hidden = lastMissed.length !== 0;

  lastFlagged = [...flagged].sort((a, b) => a - b).map(i => {
    const q = exam.questions[i];
    return {
      n: i + 1,
      question: q.question,
      source: q.source || '',
      correct: q.choices[q.answer],
      explanation: q.explanation || '',
      result: answers[i] === q.answer ? 'answered correctly' : 'answered incorrectly'
    };
  });
  // Damoni's rule (Nov 22, 2026): on a FINISHED test, only missed questions
  // need review \u2014 a flagged question answered correctly is not listed here.
  // The saved attempt record keeps the full flagged list; this is display only.
  const reviewFlagged = lastFlagged.filter(m => m.result === 'answered incorrectly');

  lastQuality = [...quality].sort((a, b) => a - b).map(i => {
    const q = exam.questions[i];
    return {
      n: i + 1,
      question: q.question,
      source: q.source || '',
      correct: q.choices[q.answer],
      explanation: q.explanation || '',
      result: answers[i] === q.answer ? 'answered correctly' : 'answered incorrectly'
    };
  });

  // Further research (Damoni, Nov 26, 2026): the question was RESOURCEFUL —
  // he wants the depth in its context turned into NEW questions. The full
  // context (exam, set, topic, question, correct answer, explanation)
  // rides the attempt record and the outbox report below.
  lastResearch = [...research].sort((a, b) => a - b).map(i => {
    const q = exam.questions[i];
    return {
      n: i + 1,
      question: q.question,
      topic: q.topic || '',
      source: q.source || '',
      correct: q.choices[q.answer],
      explanation: q.explanation || '',
      comment: researchNotesAll()[storageKey + '||' + q.question] || '',
      result: answers[i] === q.answer ? 'answered correctly' : 'answered incorrectly'
    };
  });

  // Save the attempt — RESILIENTLY (Dec 2, 2026). The old code stored
  // the full text of every asked question on every attempt and wrote
  // examHistory inside a silent try/catch: on a device whose storage
  // had filled up (months of attempts across every portal on this
  // origin), the write threw, the catch swallowed it, the results
  // screen still showed the score — and the attempt was never saved,
  // so the book kept showing 0%. Fixes: (1) `asked` is stored only
  // for draw-mode runs (the hour-series mapping that needs it); plain
  // and topic runs store an empty list. (2) If the write still does
  // not fit, older attempts are trimmed in stages and the write is
  // retried — the just-finished attempt (index 0 of its key) is never
  // trimmed. (3) If it still cannot save, the results screen SAYS so
  // instead of failing silently.
  var savedAttempt = false;
  try {
    const all = JSON.parse(localStorage.getItem('examHistory') || '{}');
    if (!Array.isArray(all[storageKey])) all[storageKey] = [];
    const drawMode = isMeta || isMeta10 || isCoverage || isRedund;
    all[storageKey].unshift({ ts: new Date().toISOString(), title: examTitle, score: score, total: exam.questions.length, secs: elapsedSecs(), missed: lastMissed, flagged: lastFlagged, quality: lastQuality, research: lastResearch, asked: drawMode ? exam.questions.map(function (q) { return q.question; }) : [] });
    all[storageKey] = all[storageKey].slice(0, 20);
    const trim = function (keep, dropAskedAll, dropMarksOld) {
      Object.keys(all).forEach(function (k) {
        all[k] = (all[k] || []).slice(0, keep);
        all[k].forEach(function (a, i) {
          if (!a) return;
          if (dropAskedAll || i > 0) a.asked = [];
          if (dropMarksOld && i > 0) { a.flagged = []; a.quality = []; a.research = []; }
        });
      });
    };
    const stages = [null, function () { trim(10, false, false); }, function () { trim(5, true, true); }, function () { trim(2, true, true); }];
    for (var si = 0; si < stages.length && !savedAttempt; si++) {
      if (stages[si]) stages[si]();
      try { localStorage.setItem('examHistory', JSON.stringify(all)); savedAttempt = true; } catch (e2) { /* try the next trim stage */ }
    }
  } catch (e) { /* fall through to the visible warning */ }
  // Dual-write (Dec 2, 2026): the newest attempts also land in a
  // small dedicated key, lastAttempts (capped at 30 records, each
  // tagged with its storage key). It is small enough to always fit,
  // and the book reads it as an extra evidence source — so a finished
  // attempt moves its book row even if the big examHistory write was
  // crowded out or a later merge reordered the history arrays.
  try {
    {
      const la = JSON.parse(localStorage.getItem('lastAttempts') || '[]');
      const rec2 = (JSON.parse(localStorage.getItem('examHistory') || '{}')[storageKey] || [])[0];
      const entry = rec2 && rec2.ts ? rec2 : { ts: new Date().toISOString(), title: examTitle, score: score, total: exam.questions.length, secs: elapsedSecs(), missed: lastMissed, flagged: lastFlagged, quality: lastQuality, research: lastResearch, asked: [] };
      const filtered = (Array.isArray(la) ? la : []).filter(function (e) { return !(e && e.key === storageKey && e.ts === entry.ts); });
      filtered.unshift(Object.assign({ key: storageKey }, entry));
      localStorage.setItem('lastAttempts', JSON.stringify(filtered.slice(0, 30)));
    }
  } catch (e) { /* the main history write already landed */ }
  if (!savedAttempt) {
    const warn = document.createElement('p');
    warn.style.cssText = 'color:#b91c1c;font-weight:700';
    warn.textContent = 'This attempt could NOT be saved — this device\'s storage is full. The score above is real, but the book cannot show it until space frees up.';
    const sc = document.getElementById('score');
    if (sc && sc.parentNode) sc.parentNode.insertBefore(warn, sc.nextSibling); else document.body.appendChild(warn);
  }

  if (isPopulation) writeBackPopulation();
}

// Population write-back (NREMT hub, Damoni, Nov 26, 2026): answers given
// in the population run land in each source set's own progress, exactly
// as if answered in place. If a set ends up fully answered, a finished
// attempt is recorded for it (score, missed, marks) and its saved place
// clears — the chapter pie moves from there. Marks made in the
// population run merge into the source sets' mark sets too.
function writeBackPopulation() {
  const byFile = {};
  exam.questions.forEach((q, i) => {
    if (q.srcFile) (byFile[q.srcFile] = byFile[q.srcFile] || []).push(i);
  });
  const files = Object.keys(byFile);
  if (!files.length) return;
  let hist = {};
  let prog = {};
  try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}'); } catch (e) { /* ignore */ }
  try { prog = JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) { /* ignore */ }
  const notes = researchNotesAll();
  files.forEach(srcFile => {
    fetch(srcFile, { cache: 'no-store' }).then(r => r.json()).then(data => {
      const qs = data.questions || [];
      if (!qs.length) return;
      const rec = prog[srcFile] || {};
      const mergedAnswers = Array.isArray(rec.answers) ? rec.answers.slice() : [];
      const fSet = new Set(rec.flagged || []), qSet = new Set(rec.quality || []), rSet = new Set(rec.research || []);
      let srcTitle = srcFile;
      byFile[srcFile].forEach(i => {
        const q = exam.questions[i], si = q.srcIdx;
        if (q.srcTitle) srcTitle = q.srcTitle;
        if (answers[i] !== undefined) mergedAnswers[si] = answers[i];
        if (flagged.has(i)) fSet.add(si);
        if (quality.has(i)) qSet.add(si);
        if (research.has(i)) rSet.add(si);
      });
      const snap = (si, extra) => {
        const q = qs[si];
        const o = { n: si + 1, question: q.question, source: q.source || '', correct: q.choices[q.answer], explanation: q.explanation || '' };
        if (extra) Object.assign(o, extra);
        return o;
      };
      const resOf = si => mergedAnswers[si] === qs[si].answer ? 'answered correctly' : 'answered incorrectly';
      const markedFrom = set => [...set].sort((a, b) => a - b).map(si => snap(si, { result: resOf(si) }));
      const complete = qs.every((_, si) => mergedAnswers[si] !== undefined);
      if (complete) {
        let sc = 0;
        const missed = [];
        qs.forEach((q, si) => {
          if (mergedAnswers[si] === q.answer) sc++;
          else missed.push(snap(si, { your: q.choices[mergedAnswers[si]] }));
        });
        const rl = [...rSet].sort((a, b) => a - b).map(si => snap(si, { topic: qs[si].topic || '', comment: notes[srcFile + '||' + qs[si].question] || '', result: resOf(si) }));
        if (!Array.isArray(hist[srcFile])) hist[srcFile] = [];
        hist[srcFile].unshift({ ts: new Date().toISOString(), title: srcTitle, score: sc, total: qs.length, secs: 0, missed: missed, flagged: markedFrom(fSet), quality: markedFrom(qSet), research: rl, asked: qs.map(q => q.question) });
        hist[srcFile] = hist[srcFile].slice(0, 20);
        delete prog[srcFile];
      } else {
        let sc = 0;
        const missedQs = [];
        qs.forEach((q, si) => {
          if (mergedAnswers[si] === q.answer) sc++;
          else if (mergedAnswers[si] !== undefined) missedQs.push(snap(si, { your: q.choices[mergedAnswers[si]] }));
        });
        const firstOpen = qs.findIndex((_, si) => mergedAnswers[si] === undefined);
        prog[srcFile] = {
          idx: firstOpen < 0 ? 0 : firstOpen, answers: mergedAnswers,
          flagged: [...fSet], quality: [...qSet], research: [...rSet],
          score: sc, total: qs.length, ts: Date.now(), secs: rec.secs || 0,
          live: {
            title: srcTitle, flaggedQs: markedFrom(fSet), qualityQs: markedFrom(qSet),
            researchQs: [...rSet].sort((a, b) => a - b).map(si => snap(si, { topic: qs[si].topic || '', result: resOf(si) })),
            missedQs: missedQs
          }
        };
      }
      try { localStorage.setItem('examHistory', JSON.stringify(hist)); } catch (e) { /* ignore */ }
      try { localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) { /* ignore */ }
    }).catch(() => { /* a source file that fails to load keeps its old state */ });
  });
}


// "Done with this slice" (Damoni, Nov 28, 2026; REDEFINED Dec 2, 2026):
// the FINISH control for a run. It sits on every question, and clicking
// it at ANY point — early, mid-test, or at the end — ends the run right
// there: the answers given so far are scored (unanswered questions
// count as not correct), the attempt is written exactly like a full
// finish (examHistory + the lastAttempts backup), and he is sent back
// to the Baseline book at the same chapter with the tested topic's row
// showing this run's count and %. The old behavior — flipping a
// sliceDone mark and leaving him in the test with no score — is GONE:
// there is no longer a done/mastered state without a percentage behind
// it. (The Diagnostic Chapter 1 Complete button is a separate control
// in diag-sheet.js and keeps its own behavior.)
var sliceDoneBtn = document.getElementById('slice-done-btn');
function sliceKey() {
  const q = exam && exam.questions ? exam.questions[idx] : null;
  return (q && q.topic && file) ? file + '|' + q.topic : null;
}
function refreshSliceBtn() {
  if (!sliceDoneBtn) return;
  sliceDoneBtn.hidden = isPopulation || !sliceKey();
  if (sliceDoneBtn.hidden) return;
  sliceDoneBtn.textContent = 'Done with this slice';
}
if (sliceDoneBtn) {
  sliceDoneBtn.onclick = () => {
    if (!sliceKey()) return;
    const q = exam.questions[idx];
    const topicForUrl = topicParam || (q && q.topic) || null;
    const chM = /(?:^|[^0-9])ch(\d+)/.exec(file || '');
    const listUrl = 'topics.html?form=exam' + (chM ? '&open=' + chM[1] : '') + (topicForUrl ? '&topic=' + encodeURIComponent(topicForUrl) : '') + (chM ? '#ch' + chM[1] : '');
    finish();
    location.href = listUrl;
  };
  refreshSliceBtn();
}

// Inline further research (Damoni, Nov 26, 2026): the button opens a
// comment form right here in the exam — same in-page pattern as the
// quality review form, fillable mid-test without losing his place. The
// comment saves to the researchNotes key (synced), and Send reports
// through examSync.sendReport as its own type (page/type 'research')
// carrying the comment plus the full question context (exam, set, topic,
// question, correct answer, explanation) — straight to Edison, no
// separate page, no download.
function researchNotesAll() {
  try { return JSON.parse(localStorage.getItem('researchNotes') || '{}'); } catch (e) { return {}; }
}
function researchNoteKey() { return storageKey + '||' + exam.questions[idx].question; }

// Inline quality review (Damoni, Nov 25, 2026): the Quality review button
// opens the form right here in the exam \u2014 no trip to the Quality page,
// no losing his place in the run. The comment saves to the same
// qualityNotes key the Quality page uses, and Send reports through the
// same examSync.sendReport path, so the ping to Edison works exactly as
// before. The Quality page itself is unchanged and still shows everything
// marked, finished or in progress.
function qualityNotesAll() {
  try { return JSON.parse(localStorage.getItem('qualityNotes') || '{}'); } catch (e) { return {}; }
}
function qualityNoteKey() { return storageKey + '||' + exam.questions[idx].question; }
document.getElementById('next-btn').onclick = () => {
  idx++;
  if (idx < exam.questions.length) { show(); renderAnswered(); saveProgress(); return; }
  finish();
};
document.getElementById('back-btn').onclick = () => {
  if (idx === 0) return;
  idx--;
  show();
  renderAnswered();
  saveProgress();
};
document.getElementById('retry-btn').onclick = () => { clearProgress(); location.reload(); };
