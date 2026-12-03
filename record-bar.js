// Topic Record Bar (Damoni, Dec 2, 2026): a paged record on the NREMT
// chapter list. Back / Forward move through chapters (1..10); each
// page lists that chapter's topics as numbered rows — topic name, and
// at the end of the row the % of that topic's questions completed
// (correct share from the deciding attempt, the same evidence the
// chapter pies use; Chapter 1 counts rebuilt-set attempts only, the
// Dec 1, 2026 cutoff). Read-only: it never writes anything.
(function () {
  var params = new URLSearchParams(location.search);
  if (params.get('cat') !== 'NREMT') return;
  var mount = document.getElementById('record-bar');
  if (!mount) return;
  var hist = {};
  try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}') || {}; } catch (e) { hist = {}; }
  var CH1_CUTOFF = Date.parse('2026-12-01T14:15:00Z');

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
    '<span class="rb-ch" id="rb-ch">Chapter 1</span>' +
    '<button type="button" class="rb-nav" id="rb-fwd">Forward &rarr;</button>' +
    '<span class="rb-note">Topic record — % of questions completed per topic</span></div>' +
    '<div class="rb-list" id="rb-list"><p>Loading…</p></div></div>';
  var listEl = mount.querySelector('#rb-list');
  var chEl = mount.querySelector('#rb-ch');
  var backBtn = mount.querySelector('#rb-back');
  var fwdBtn = mount.querySelector('#rb-fwd');
  var chapters = [];
  var cache = {};
  var cur = 1;

  function render() {
    chEl.textContent = 'Chapter ' + cur;
    backBtn.disabled = cur <= 1;
    fwdBtn.disabled = cur >= chapters.length;
    listEl.innerHTML = '<p>Loading…</p>';
    loadChapter(cur).then(function (topics) {
      if (!topics.length) { listEl.innerHTML = '<p>No topics found for this chapter.</p>'; return; }
      listEl.innerHTML = topics.map(function (t, i) {
        return '<div class="tp-row" style="cursor:default"><span class="tp-row-n">' + (i + 1) + '.</span>' +
          '<span class="tp-row-name">' + t.topic.replace(/</g, '&lt;') + '</span>' +
          '<span class="tp-row-count">' + t.pct + '%</span></div>';
      }).join('');
    });
  }
  function loadChapter(ch) {
    if (cache[ch]) return cache[ch];
    cache[ch] = fetch('index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (idx) {
      var files = (idx.exams || []).filter(function (e) {
        return e.category === 'NREMT' && +e.chapter === ch && /-set\d+\.json$/.test(e.file);
      }).map(function (e) { return e.file; });
      return Promise.all(files.map(function (f) {
        return fetch(f, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          return { file: f, questions: d.questions || [] };
        }).catch(function () { return { file: f, questions: [] }; });
      }));
    }).then(function (groups) {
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
    }).catch(function () { return []; });
    return cache[ch];
  }
  backBtn.addEventListener('click', function () { if (cur > 1) { cur--; render(); } });
  fwdBtn.addEventListener('click', function () { if (cur < chapters.length) { cur++; render(); } });

  fetch('index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (idx) {
    var seen = {};
    (idx.exams || []).forEach(function (e) { if (e.category === 'NREMT' && e.chapter) seen[+e.chapter] = true; });
    chapters = Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
    if (!chapters.length) { mount.innerHTML = ''; return; }
    cur = chapters[0];
    render();
  }).catch(function () { mount.innerHTML = ''; });
})();
