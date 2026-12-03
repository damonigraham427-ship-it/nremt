// Topic Record scroller (Damoni, Dec 2, 2026 — revised same day): ONE
// scroller on the NREMT chapter list. No chapter pages: every
// chapter's topics in one continuous numbered list, each row ending
// with the % of that topic's questions completed (correct share from
// the deciding attempt, the same evidence the chapter pies use;
// Chapter 1 counts rebuilt-set attempts only, the Dec 1, 2026
// cutoff). Back / Forward page through the list. Read-only.
(function () {
  var params = new URLSearchParams(location.search);
  if (params.get('cat') !== 'NREMT') return;
  var mount = document.getElementById('record-bar');
  if (!mount) return;
  var hist = {};
  try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}') || {}; } catch (e) { hist = {}; }
  var CH1_CUTOFF = Date.parse('2026-12-01T14:15:00Z');
  var PAGE = 20;

  function pctFor(file, questions, cutoff) {
    var byT = {};
    questions.forEach(function (q) { if (q.topic) (byT[q.topic] || (byT[q.topic] = [])).push(q); });
    var out = {};
    function consider(topic, attempt, qs) {
      if (!attempt) return;
      if (cutoff && (Date.parse(attempt.ts || '') || 0) < cutoff) return;
      var missed = {};
      (attempt.missed || []).forEach(function (m) { missed[m.question] = true; });
      var correct = 0;
      qs.forEach(function (q) { if (!missed[q.question]) correct++; });
      var ts = Date.parse(attempt.ts || '') || 0;
      if (!out[topic] || ts >= out[topic].ts) out[topic] = { pct: Math.round(100 * correct / qs.length), ts: ts };
    }
    Object.keys(byT).forEach(function (topic) {
      var setA = hist[file] || [];
      consider(topic, setA.length ? setA[0] : null, byT[topic]);
      var tA = hist[file + '#topic:' + topic] || [];
      consider(topic, tA.length ? tA[0] : null, byT[topic]);
    });
    return out;
  }

  mount.innerHTML = '<div class="rb-wrap"><div class="rb-head">' +
    '<button type="button" class="rb-nav" id="rb-back">&larr; Back</button>' +
    '<span class="rb-ch" id="rb-page">Topic record</span>' +
    '<button type="button" class="rb-nav" id="rb-fwd">Forward &rarr;</button>' +
    '<span class="rb-note">% of questions completed per topic</span></div>' +
    '<div class="rb-list" id="rb-list"><p>Loading…</p></div></div>';
  var listEl = mount.querySelector('#rb-list');
  var pageEl = mount.querySelector('#rb-page');
  var backBtn = mount.querySelector('#rb-back');
  var fwdBtn = mount.querySelector('#rb-fwd');
  var all = [];
  var page = 0;

  function render() {
    var pages = Math.max(1, Math.ceil(all.length / PAGE));
    if (page > pages - 1) page = pages - 1;
    if (page < 0) page = 0;
    pageEl.textContent = 'Topic record · Page ' + (page + 1) + ' of ' + pages;
    backBtn.disabled = page <= 0;
    fwdBtn.disabled = page >= pages - 1;
    var slice = all.slice(page * PAGE, page * PAGE + PAGE);
    listEl.innerHTML = slice.map(function (t, i) {
      return '<div class="tp-row" style="cursor:default"><span class="tp-row-n">' + (page * PAGE + i + 1) + '.</span>' +
        '<span class="tp-row-name">' + t.topic.replace(/</g, '&lt;') + '</span>' +
        '<span class="tp-row-count">' + t.pct + '%</span></div>';
    }).join('');
    listEl.scrollTop = 0;
  }
  backBtn.addEventListener('click', function () { if (page > 0) { page--; render(); } });
  fwdBtn.addEventListener('click', function () { page++; render(); });

  fetch('index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (idx) {
    var byCh = {};
    (idx.exams || []).forEach(function (e) {
      if (e.category === 'NREMT' && e.chapter && /-set\d+\.json$/.test(e.file)) {
        (byCh[+e.chapter] || (byCh[+e.chapter] = [])).push(e.file);
      }
    });
    var chs = Object.keys(byCh).map(Number).sort(function (a, b) { return a - b; });
    return Promise.all(chs.map(function (ch) {
      return Promise.all(byCh[ch].map(function (f) {
        return fetch(f, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          return { file: f, questions: d.questions || [] };
        }).catch(function () { return { file: f, questions: [] }; });
      })).then(function (groups) {
        var byT = {};
        var order = [];
        groups.forEach(function (g) {
          var pcts = pctFor(g.file, g.questions, ch === 1 ? CH1_CUTOFF : 0);
          g.questions.forEach(function (q) {
            if (!q.topic) return;
            if (!byT[q.topic]) { byT[q.topic] = { topic: q.topic, n: q.topic_n || 0, pct: 0 }; order.push(byT[q.topic]); }
            var p = pcts[q.topic];
            if (p) byT[q.topic].pct = p.pct;
          });
        });
        order.sort(function (a, b) { return a.n - b.n; });
        return order;
      });
    })).then(function (perCh) {
      perCh.forEach(function (rows) { rows.forEach(function (r) { all.push(r); }); });
      if (!all.length) { mount.innerHTML = ''; return; }
      render();
    });
  }).catch(function () { mount.innerHTML = ''; });
})();
