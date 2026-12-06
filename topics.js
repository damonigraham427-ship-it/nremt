// Topics page — per-chapter circle (ALEKS-style): slice = set (topic group),
// dark = mastered topics, light = learning, pale = ready.
// Interaction: moving around the circle lights the slice under the pointer and
// the center shows that slice's % in its color; only the active slice's topics
// are shown (in the panel under the circle). Tap/click locks a slice open.
// Topic status comes from the latest finished attempt per exam file (examHistory).
(function () {
  var hist = {};
  try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}'); } catch (e) { hist = {}; }
  // The book reads history ONCE at load — a test finished after the
  // page loaded (or in a tab restored from before the test) never
  // moved its row (Damoni, Dec 2, 2026: "I took a test but it won't
  // show my percentage"). reloadState re-reads both state keys;
  // refreshIfChanged re-renders the book when they actually changed.
  var lastStateKey = '';
  function stateKey() {
    var h = '', d = '', m = '';
    try { h = localStorage.getItem('examHistory') || ''; } catch (e) {}
    try { d = localStorage.getItem('sliceDone') || ''; } catch (e) {}
    try { m = (function () { var a = []; for (var i = 1; i <= 41; i++) a.push('nremt1-ch' + i); return a; })().map(function (k) { return localStorage.getItem(k) || ''; }).join('|'); } catch (e) {}
    return h.length + ':' + d.length + ':' + m.length + ':' + h.slice(0, 64) + ':' + d.slice(0, 64) + ':' + m.slice(0, 64);
  }
  function reloadState() {
    try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}'); } catch (e) { hist = {}; }
    try { sliceDone = JSON.parse(localStorage.getItem('sliceDone') || '{}'); } catch (e) { sliceDone = {}; }
    // Normalize + rescue (Dec 2, 2026): (a) attempts whose ts was
    // stored as a NUMBER (ms epoch) used to fail Date.parse and get
    // filtered out of Chapter 1 entirely — coerce them to ISO text.
    // (b) lastAttempts (the exam page's small dual-write of the
    // newest finished attempts) is folded into the in-memory history:
    // an attempt the book can see there counts even if the big
    // examHistory write was crowded out on a full device or a merge
    // reordered its arrays. In-memory only — storage is not rewritten.
    Object.keys(hist || {}).forEach(function (k) {
      (hist[k] || []).forEach(function (a) { if (a && typeof a.ts === 'number') a.ts = new Date(a.ts).toISOString(); });
    });
    try {
      var la = JSON.parse(localStorage.getItem('lastAttempts') || '[]');
      (Array.isArray(la) ? la : []).forEach(function (e) {
        if (!e || !e.key || !e.ts) return;
        var rec = {}; Object.keys(e).forEach(function (f) { if (f !== 'key') rec[f] = e[f]; });
        if (typeof rec.ts === 'number') rec.ts = new Date(rec.ts).toISOString();
        var arr = hist[e.key] || (hist[e.key] = []);
        if (!arr.some(function (a) { return a && a.ts === rec.ts; })) arr.unshift(rec);
      });
    } catch (e) {}
    lastStateKey = stateKey();
  }

  // "Done with this slice" (Damoni, Nov 28, 2026): a manual completion mark
  // per slice — a topic in a set — stored in the sliceDone key and synced
  // like everything else. Record key: file + '|' + topic; shape
  // { done: bool, ts: ms }. While done, that topic shows Mastered. The mark
  // STANDS over attempts — a later unfinished attempt does not un-complete
  // it; tapping the button again (done:false with a newer ts) is the undo,
  // and the topic falls back to its attempt-based status. The button lives
  // on every exam question (it completes the current question's slice) and
  // on the set's panel here (it writes one record per topic in the set).
  var sliceDone = {};
  try { sliceDone = JSON.parse(localStorage.getItem('sliceDone') || '{}'); } catch (e) { sliceDone = {}; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function shortTitle(e) {
    var t = e.title || e.file;
    var pre = (e.category || '') + ' \u2014 ';
    if (t.indexOf(pre) === 0) t = t.slice(pre.length);
    var pre2 = 'Chapter ' + e.chapter + ', ';
    if (t.indexOf(pre2) === 0) t = t.slice(pre2.length);
    return t;
  }
  var params = new URLSearchParams(location.search);
  var chParam = params.get('ch');

  function route() {
  reloadState();
  fetch('index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (idx) {
    var allNremt = (idx.exams || []).filter(function (e) { return e.category === 'NREMT'; });
    var entries = allNremt.filter(function (e) { return !/macro/.test(e.file); });
    var chapters = [];
    entries.forEach(function (e) { if (chapters.indexOf(e.chapter) === -1) chapters.push(e.chapter); });
    chapters.sort(function (a, b) { return a - b; }); for (var i = 11; i <= 41; i++) if (chapters.indexOf(i) === -1) chapters.push(i); chapters.sort(function (a, b) { return a - b; });
    // Every route lands on the book now (Dec 3, 2026): the old
    // chapter-card hub and per-chapter circle pages are removed.
    if (params.get('form') === 'exam' && chParam) { renderBook(entries, chapters, chParam); return; }
    if (params.get('form') === 'exam') { renderBookAll(entries, chapters); return; }
    // Chapter 1 without the exam form IS Diagnostic Chapter 1
    // (Damoni, Dec 1, 2026): its page is the diagnostic list.
    if (String(chParam) === '1') { location.replace('diagnostic.html'); return; }
    if (chParam) { renderBook(entries, chapters, chParam); return; }
    renderBookAll(entries, chapters);
  }).catch(function () {
    document.getElementById('tp-chapters').textContent = 'Could not load the exam list.';
  });
  }
  route();
  // Re-read on return: back-button restore, tab regaining focus, a
  // test finished in another tab (storage event), and one delayed
  // pass for a sync merge that lands just after first paint. The
  // state-key guard makes each a no-op when nothing changed.
  function refreshIfChanged() {
    if (params.get('form') !== 'exam') return;
    if (stateKey() === lastStateKey) return;
    var y = window.scrollY || 0;
    route();
    setTimeout(function () { window.scrollTo(0, y); }, 900);
  }
  window.addEventListener('pageshow', refreshIfChanged);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshIfChanged(); });
  window.addEventListener('storage', function (e) { if (e.key === 'examHistory' || e.key === 'sliceDone' || (e.key && e.key.indexOf('nremt1-ch') === 0)) refreshIfChanged(); });
  setTimeout(refreshIfChanged, 3000);
  setTimeout(refreshIfChanged, 8000);

  function statusFor(file, questions) {
    // Evidence per topic, newest wins, from two sources:
    //  - the latest full-set attempt: hist[file]
    //  - the latest topic run:        hist[file + '#topic:' + name]
    var byTopicQ = {};
    questions.forEach(function (q) {
      if (!q.topic) return;
      (byTopicQ[q.topic] || (byTopicQ[q.topic] = [])).push(q);
    });
    var out = {};
    function consider(topic, attempt, runQuestions) {
      if (!attempt) return;
      var missed = {};
      (attempt.missed || []).forEach(function (m) { missed[m.question] = true; });
      var flagged = {};
      (attempt.flagged || []).forEach(function (m) { flagged[m.question] = true; });
      var n = 0, correct = 0, fl = 0;
      runQuestions.forEach(function (q) {
        n++;
        if (!missed[q.question]) correct++;
        if (flagged[q.question]) fl++;
      });
      if (!n) return;
      var ts = Date.parse(attempt.ts || '') || 0;
      if (!out[topic] || ts >= out[topic].ts) {
        out[topic] = { n: n, correct: correct, flagged: fl, ts: ts };
      }
    }
    // Newest attempt per key BY TIMESTAMP, not by array position —
    // a merge or an older writer can leave an array out of order, and
    // position [0] then hides the newest attempt (Dec 2, 2026).
    function newest(arr) {
      var best = null, bestTs = -1;
      (arr || []).forEach(function (a) {
        if (!a) return;
        var ts = Date.parse(a.ts || '') || 0;
        if (ts >= bestTs) { bestTs = ts; best = a; }
      });
      return best;
    }
    var latestSet = newest(hist[file] || []);
    Object.keys(byTopicQ).forEach(function (topic) {
      consider(topic, latestSet, byTopicQ[topic]);
      var key = file + '#topic:' + topic;
      consider(topic, newest(hist[key] || []), byTopicQ[topic]);
    });
    return out;
  }

  // Baseline Book (Damoni, Dec 2, 2026, via the Cognitive Psychology
  // Bot; refined same day): ALL the normal chapters in ONE scrolling
  // book. He scrolls between chapters — no Back/Forward buttons.
  // Each chapter is a headed part; clicking the chapter heading opens
  // or closes its part (the heading is the control, no extra button).
  // Underneath each chapter, its topics are sections in place showing
  // the topic's PERCENTAGE complete; clicking a topic's name opens
  // that topic's test. "Done with this slice" lives inside the test,
  // not in the sections. No pies anywhere in the book. Chapter 1
  // keeps its Dec 1, 2026 rebuild cutoff (attempts and marks before
  // Dec 1, 2026, 08:15 CST do not count — the rebuilt sets replaced
  // the questions under the same keys).
  function chapterTopics(entries, ch) {
    var setEntries = Number(ch) >= 5 ? [{ file: 'nremt-ch' + ch + '-cases.json' }] : entries.filter(function (e) { return String(e.chapter) === String(ch) && /-set\d+\.json$/.test(e.file); });
    return Promise.all(setEntries.map(function (e) {
      return fetch(e.file, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        return { entry: e, questions: d.questions || [] };
      }).catch(function () { return { entry: e, questions: [] }; });
    })).then(function (groups) {
      var topics = [];
      var CUTOFF = String(ch) === '1' ? Date.parse('2026-12-01T14:15:00Z') : 0;
      var fullHist = hist;
      if (CUTOFF) {
        var cutHist = {};
        Object.keys(fullHist || {}).forEach(function (k) {
          cutHist[k] = (fullHist[k] || []).filter(function (a) { return a && (Date.parse(a.ts || '') || 0) >= CUTOFF; });
        });
        hist = cutHist;
      }
      groups.forEach(function (g) {
        var per = statusFor(g.entry.file, g.questions);
        var byTopic = {};
        g.questions.forEach(function (q) {
          if (!q.topic) return;
          var t = byTopic[q.topic] || (byTopic[q.topic] = { topic: q.topic, n: q.topic_n || 0, file: g.entry.file, setName: shortTitle(g.entry), questions: [] });
          t.questions.push(q);
        });
        Object.keys(byTopic).forEach(function (k) {
          var t = byTopic[k];
          var s = per && per[t.topic];
          if (!s) { t.status = 'Ready to Learn'; t.pct = 0; t.correctN = 0; }
          else { t.pct = Math.round(100 * s.correct / s.n); t.correctN = s.correct; t.status = (s.correct / s.n) >= 0.8 ? 'Mastered' : 'Learning'; }
          // Status comes from attempts ONLY (Damoni, Dec 2, 2026):
          // a sliceDone mark no longer raises a topic to Mastered —
          // the summary line and the rows must agree, and there is no
          // done state without a percentage behind it. (Marks written
          // earlier stay in storage; they just no longer drive status.)
          t._auto = t.status;
          topics.push(t);
        });
      });
      hist = fullHist;
      topics.sort(function (a, b) { return a.n - b.n; });
      return topics;
    });
  }
  function sectionsHTML(topics, ch) {
    // Compact one-line rows (Damoni, Dec 2, 2026): number, topic
    // name, questions-complete count, % at the end of the row. No
    // set names, no standing labels, no second line.
    var parts = [];
    topics.forEach(function (t, i) {
      parts.push('<div class="tp-row"><a class="tp-row-link" href="exam.html?exam=' + encodeURIComponent(t.file) + '&topic=' + encodeURIComponent(t.topic) + '">' + (i + 1) + '. ' + esc(t.topic) + '</a><span class="tp-row-count">' + t.correctN + ' of ' + t.questions.length + ' \u00B7 ' + t.pct + '%</span></div>');
    });
    return parts.join('');
  }
  function standingLine(topics) {
    var mastered = topics.filter(function (t) { return t.status === 'Mastered'; }).length;
    var totalQ = topics.reduce(function (n, t) { return n + t.questions.length; }, 0);
    return mastered + ' of ' + topics.length + ' topics mastered \u00B7 ' + totalQ + ' questions';
  }
  // Mainline chapter view (Chapters 1-41, Dec 6, 2026): the topic rows
  // are replaced by the chapter's Mainline test. Answered X of N is
  // the judged count in the chapter state key ('nremt1-ch' + chapter)
  // over the chapter's total (set files for 1-4, cases file for 5-41).
  function mlAnsweredLine(ch, topics) {
    var total = topics.reduce(function (n, t) { return n + t.questions.length; }, 0);
    var n = 0;
    try {
      var st = JSON.parse(localStorage.getItem('nremt1-ch' + ch) || 'null');
      if (st && st.entries) {
        var resetTs = st.resetTs || 0;
        Object.keys(st.entries).forEach(function (qid) {
          var e = st.entries[qid];
          if (e && (e.ts || 0) > resetTs) n++;
        });
      }
    } catch (e) {}
    return 'Answered: ' + n + ' of ' + total;
  }
  function mlChapterLinks(ch) {
    var links = [
      ['Chapter ' + ch + ' test', 'ch-mainline.html?ch=' + ch],
      ['Missed questions', 'ch-missed.html?ch=' + ch],
      ['Correct answers', 'ch-correct.html?ch=' + ch]
    ];
    return links.map(function (l) {
      return '<p><a class="tp-practice" href="' + l[1] + '">' + esc(l[0]) + '</a></p>';
    }).join('');
  }
  function bookShell() {
    document.getElementById('tp-main').hidden = false;
    var detail = document.getElementById('tp-detail');
    var bookBox = document.getElementById('tp-book');
    if (!bookBox) {
      bookBox = document.createElement('div');
      bookBox.id = 'tp-book';
      bookBox.className = 'tp-book';
      detail.parentNode.insertBefore(bookBox, detail);
    }
    return { detail: detail, bookBox: bookBox };
  }
  function renderBook(entries, chapters, chParam) {
    var ch = String(chParam);
    document.getElementById('tp-title').textContent = ch === '1' ? 'Baseline Book — New Chapter 1' : 'Baseline Book — Chapter ' + ch;
    document.getElementById('tp-note').textContent = ch === '1'
      ? 'Status from your attempts on the REBUILT sets only — attempts on the old Chapter 1 sets do not count here. Mastered = 80%+ correct.'
      : 'Status from your attempts. Mastered = 80%+ correct.';
    var shell = bookShell();
    chapterTopics(entries, ch).then(function (topics) {
      if (Number(ch) >= 1 && Number(ch) <= 41) {
        shell.detail.innerHTML = '<p class="tp-detail-counts">' + mlAnsweredLine(ch, topics) + '</p>';
        shell.bookBox.innerHTML = mlChapterLinks(ch);
        return;
      }
      shell.detail.innerHTML = '<p class="tp-detail-counts">' + standingLine(topics) + '</p>';
      shell.bookBox.innerHTML = sectionsHTML(topics, ch);
    }).catch(function () {
      shell.detail.textContent = 'Could not load this chapter.';
    });
  }
  function renderBookAll(entries, chapters) {
    document.getElementById('tp-title').textContent = 'Baseline Book';
    document.getElementById('tp-note').textContent = 'One chapter at a time. Use the chapter buttons at the bottom to move between chapters. Click a topic to open its test. Mastered = 80%+ correct.';
    var shell = bookShell();
    shell.detail.innerHTML = '';
    Promise.all(chapters.map(function (ch) {
      return chapterTopics(entries, ch).then(function (topics) { return { ch: ch, topics: topics }; });
    })).then(function (parts) {
      // One chapter at a time (Damoni, Dec 3, 2026): only the current
      // chapter's part is on the page — every other chapter is fully
      // hidden, so there is no long page to scroll through. The
      // pinned chapter buttons step between chapters.
      shell.bookBox.innerHTML = parts.map(function (p, i) {
        var body;
        if (Number(p.ch) >= 1 && Number(p.ch) <= 41) {
          body = '<p class="tp-detail-counts">' + mlAnsweredLine(p.ch, p.topics) + '</p>' + mlChapterLinks(p.ch);
          if (String(p.ch) === '1') body = '<p class="check-note">Status from your attempts on the REBUILT sets only — attempts on the old Chapter 1 sets do not count here.</p>' + body;
        } else {
          body = '<p class="tp-detail-counts">' + standingLine(p.topics) + '</p>' + sectionsHTML(p.topics, p.ch);
        }
        return '<div class="tp-ch-part" data-ch="' + p.ch + '"' + (i === 0 ? '' : ' hidden') + '>' +
          '<h2 class="tp-ch-head" data-ch="' + p.ch + '">Chapter ' + p.ch + (String(p.ch) === '1' ? ' \u2014 New Chapter 1' : '') + '</h2>' +
          '<div class="tp-ch-body" data-ch="' + p.ch + '">' + body + '</div></div>';
      }).join('');
      var navIdx = 0;
      var navBox = document.getElementById('ch-nav');
      var navLabel = document.getElementById('ch-nav-label');
      var prevBtn = document.getElementById('ch-prev');
      var nextBtn = document.getElementById('ch-next');
      function paintNav() {
        if (!navBox) return;
        navBox.hidden = false;
        if (navLabel) navLabel.textContent = 'Chapter ' + parts[navIdx].ch + ' of ' + parts[parts.length - 1].ch;
        if (prevBtn) prevBtn.disabled = navIdx <= 0;
        if (nextBtn) nextBtn.disabled = navIdx >= parts.length - 1;
      }
      function showPart(i) {
        shell.bookBox.querySelectorAll('.tp-ch-part').forEach(function (el) { el.hidden = true; });
        var part = shell.bookBox.querySelector('.tp-ch-part[data-ch="' + parts[i].ch + '"]');
        if (part) { part.hidden = false; part.scrollIntoView({ block: 'start' }); }
      }
      function jumpTo(i) {
        if (i < 0 || i >= parts.length) return;
        navIdx = i;
        showPart(i);
        paintNav();
      }
      if (prevBtn) prevBtn.addEventListener('click', function () { jumpTo(navIdx - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { jumpTo(navIdx + 1); });
      paintNav();
      // Return landing (Damoni, Dec 2, 2026): a finished test sends
      // him back with ?open=<chapter>&topic=<name> — that chapter is
      // shown alone and the tested topic's row flashes so he lands
      // on the updated %.
      var openCh = params.get('open');
      if (openCh) {
        var oi = parts.map(function (p) { return String(p.ch); }).indexOf(String(openCh));
        if (oi >= 0) { navIdx = oi; showPart(oi); paintNav(); }
        var body2 = shell.bookBox.querySelector('.tp-ch-body[data-ch="' + openCh + '"]');
        var topicWanted = params.get('topic');
        if (topicWanted && body2) {
          body2.querySelectorAll('a').forEach(function (a) {
            if (a.textContent.replace(/^\s*\d+\.\s*/, '').trim() === topicWanted) {
              var row = a.parentElement || a;
              row.style.background = '#fef08a';
              setTimeout(function () { row.style.background = ''; }, 2600);
              setTimeout(function () { a.scrollIntoView({ block: 'center' }); }, 120);
            }
          });
        }
      }
    }).catch(function () {
      shell.detail.textContent = 'Could not load the book.';
    });
  }

  // (The old per-chapter circle pages — renderCards, renderChapter,
  // buildChapter and their pie helpers — were removed Dec 3, 2026:
  // the Baseline book replaced them; every topics.html route now
  // lands on the book.)

})();
