// "Questions I Missed" booklet (Damoni, Dec 2, 2026): the third book
// on My Book List. One scrolling book, chapters as headed parts
// (click a heading opens/closes its part, same form as the Baseline
// book). Inside each chapter, missed questions are grouped by test
// section (the set / exam file). Source: finished attempts in
// examHistory — per test section only the LATEST finished attempt
// counts (his Nov 22, 2026 rule): a question missed in the latest
// attempt is in the booklet; getting it right on a retake drops it
// out on the next attempt. Chapters and sections with no missed
// questions show nothing.
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function histAll() {
    try { return JSON.parse(localStorage.getItem('examHistory') || '{}'); } catch (e) { return {}; }
  }
  function shortTitle(e) { return String(e.title || e.file).replace(/^NREMT — /, ''); }

  fetch('index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (data) {
    var entries = (data.exams || []).filter(function (e) { return e.category === 'NREMT' && e.chapter && e.chapter !== 'Other'; });
    var hist = histAll();
    var byChapter = {};
    // Cutoff (Damoni, Dec 2, 2026): the booklet counts ONLY attempts
    // made on or after today — Dec 2, 2026, 12:00 AM America/Chicago.
    // Older attempts stay in storage untouched; they just never show.
    var CUTOFF = Date.parse('2026-12-02T06:00:00Z');
    entries.forEach(function (e) {
      var runs = hist[e.file];
      if (!Array.isArray(runs) || !runs.length) return;
      runs = runs.filter(function (a) { return a && (Date.parse(a.ts || '') || 0) >= CUTOFF; });
      if (!runs.length) return;
      var latest = runs[0]; // history is newest-first per file key
      var missed = (latest && latest.missed) || [];
      if (!missed.length) return;
      var ch = String(e.chapter);
      (byChapter[ch] = byChapter[ch] || []).push({ entry: e, missed: missed });
    });
    var chapters = Object.keys(byChapter).sort(function (a, b) { return (+a || 99) - (+b || 99); });
    var box = document.getElementById('missed-book');
    var counts = document.getElementById('missed-counts');
    if (!chapters.length) {
      counts.textContent = 'No missed questions right now.';
      box.innerHTML = '';
      return;
    }
    var total = 0;
    chapters.forEach(function (ch) { byChapter[ch].forEach(function (s) { total += s.missed.length; }); });
    counts.textContent = total + ' missed question' + (total === 1 ? '' : 's') + ' · latest attempt per test section';
    box.innerHTML = chapters.map(function (ch) {
      var secs = byChapter[ch].map(function (s) {
        var items = s.missed.map(function (m) {
          return '<div class="tp-sec"><p>' + esc(m.question) + '</p>' +
            '<p>Your answer: ' + esc(m.your == null ? '(no answer)' : m.your) + ' · Correct: ' + esc(m.correct) + '</p>' +
            (m.explanation ? '<p>' + esc(m.explanation) + '</p>' : '') + '</div>';
        }).join('');
        return '<h3>' + esc(shortTitle(s.entry)) + '</h3>' + items;
      }).join('');
      return '<h2 class="tp-ch-head" data-ch="' + esc(ch) + '">Chapter ' + esc(ch) + '</h2>' +
        '<div class="tp-ch-body" data-ch="' + esc(ch) + '">' + secs + '</div>';
    }).join('');
    box.querySelectorAll('.tp-ch-head').forEach(function (h) {
      h.addEventListener('click', function () {
        var body = box.querySelector('.tp-ch-body[data-ch="' + h.getAttribute('data-ch') + '"]');
        if (body) body.style.display = body.style.display === 'none' ? '' : 'none';
      });
    });
  }).catch(function () {
    document.getElementById('missed-counts').textContent = 'Could not load the book.';
  });
})();
