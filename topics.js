// Topics page — per-chapter circle (ALEKS-style): slice = set (topic group),
// dark = mastered topics, light = learning, pale = ready.
// Interaction: moving around the circle lights the slice under the pointer and
// the center shows that slice's % in its color; only the active slice's topics
// are shown (in the panel under the circle). Tap/click locks a slice open.
// Topic status comes from the latest finished attempt per exam file (examHistory).
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  var STATUS = {
    'Mastered': '#15803d',
    'Learning': '#f59e0b',
    'Ready to Learn': '#2563eb'
  };
  var hist = {};
  try { hist = JSON.parse(localStorage.getItem('examHistory') || '{}'); } catch (e) { hist = {}; }
  // The book reads history ONCE at load — a test finished after the
  // page loaded (or in a tab restored from before the test) never
  // moved its row (Damoni, Dec 2, 2026: "I took a test but it won't
  // show my percentage"). reloadState re-reads both state keys;
  // refreshIfChanged re-renders the book when they actually changed.
  var lastStateKey = '';
  function stateKey() {
    var h = '', d = '';
    try { h = localStorage.getItem('examHistory') || ''; } catch (e) {}
    try { d = localStorage.getItem('sliceDone') || ''; } catch (e) {}
    return h.length + ':' + d.length + ':' + h.slice(0, 64) + ':' + d.slice(0, 64);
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
  function sliceIsDone(f, topic) { var r = sliceDone[f + '|' + topic]; return !!(r && r.done); }
  function setSliceDone(f, topic, done) {
    sliceDone[f + '|' + topic] = { done: !!done, ts: Date.now() };
    try { localStorage.setItem('sliceDone', JSON.stringify(sliceDone)); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function tint(hex, f) { // mix hex color with white; f = fraction of white
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r + (255 - r) * f); g = Math.round(g + (255 - g) * f); b = Math.round(b + (255 - b) * f);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function shortTitle(e) {
    var t = e.title || e.file;
    var pre = (e.category || '') + ' \u2014 ';
    if (t.indexOf(pre) === 0) t = t.slice(pre.length);
    var pre2 = 'Chapter ' + e.chapter + ', ';
    if (t.indexOf(pre2) === 0) t = t.slice(pre2.length);
    return t;
  }
  function wedge(cx, cy, r, a0, a1) {
    if (a1 - a0 >= Math.PI * 2) a1 = a0 + Math.PI * 2 - 0.0001;
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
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
    chapters.sort(function (a, b) { return a - b; });
    if (!chParam && params.get('form') !== 'exam') return renderCards(entries, chapters);
    var macro = allNremt.filter(function (e) { return /macro/.test(e.file) && String(e.chapter) === String(chParam); })[0] || null;
    // Chapter 1 (Damoni, Nov 29, 2026): the ORIGINAL Ch 1 pie (the 6
    // sets) is removed. In its place sits a SECOND pie populated by
    // the diagnostic (see renderDiagPie). His Ch 1 attempt history and
    // the set files stay in storage untouched. Other chapters render
    // as before; Macro and Case Study pies too.
    if (params.get('form') === 'exam' && chParam) { renderBook(entries, chapters, chParam); return; }
    if (params.get('form') === 'exam') { renderBookAll(entries, chapters); return; }
    // Chapter 1 without the exam form IS Diagnostic Chapter 1 now
    // (Damoni, Dec 1, 2026): its page is the diagnostic list.
    if (String(chParam) === '1') { location.replace('diagnostic.html'); return; }
    renderChapter(entries.filter(function (e) { return String(e.chapter) === String(chParam); }), chParam, macro);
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
  window.addEventListener('storage', function (e) { if (e.key === 'examHistory' || e.key === 'sliceDone') refreshIfChanged(); });
  setTimeout(refreshIfChanged, 3000);
  setTimeout(refreshIfChanged, 8000);

  function renderCards(entries, chapters) {
    var box = document.getElementById('tp-chapters');
    chapters.forEach(function (ch) {
      var es = entries.filter(function (e) { return e.chapter === ch; });
      var topics = 0, questions = 0;
      es.forEach(function (e) {
        var m = /Topics (\d+)\u2013(\d+)/.exec(e.title || '');
        if (m) topics += (+m[2] - +m[1] + 1);
        var q = /(\d+) questions/.exec(e.note || '');
        if (q) questions += +q[1];
      });
      var a = document.createElement('a');
      a.className = 'nav-card tp-card';
      a.href = 'topics.html?ch=' + ch + '&form=exam';
      a.innerHTML = 'Chapter ' + ch + '<small>' + topics + ' topics \u00B7 ' + questions + ' questions</small>';
      box.appendChild(a);
    });
  }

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
    var setEntries = entries.filter(function (e) { return String(e.chapter) === String(ch) && /-set\d+\.json$/.test(e.file); });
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
  function markDone(f, topic, cutoff) {
    var r = sliceDone[f + '|' + topic];
    return !!(r && r.done && (!cutoff || (+r.ts || 0) >= cutoff));
  }
  function sectionsHTML(topics, ch) {
    // Compact one-line rows (Damoni, Dec 2, 2026): number, topic
    // name, questions-complete count, % at the end of the row. No
    // set names, no standing labels, no second line.
    var parts = [];
    topics.forEach(function (t, i) {
      parts.push('<div class="tp-row"><a class="tp-row-link" href="exam.html?exam=' + encodeURIComponent(t.file) + '&topic=' + encodeURIComponent(t.topic) + '">' + (i + 1) + '. ' + esc(t.topic) + '</a><span class="tp-row-count">' + t.correctN + ' of ' + t.questions.length + ' · ' + t.pct + '%</span></div>');
    });
    return parts.join('');
  }
  function standingLine(topics) {
    var mastered = topics.filter(function (t) { return t.status === 'Mastered'; }).length;
    var totalQ = topics.reduce(function (n, t) { return n + t.questions.length; }, 0);
    return mastered + ' of ' + topics.length + ' topics mastered · ' + totalQ + ' questions';
  }
  function bookShell() {
    var svgEl = document.getElementById('tp-pie');
    if (svgEl) svgEl.style.display = 'none';
    var hint = document.querySelector('.tp-center-hint');
    if (hint) hint.hidden = true;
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
      shell.detail.innerHTML = '<p class="tp-detail-counts">' + standingLine(topics) + '</p>';
      shell.bookBox.innerHTML = sectionsHTML(topics, ch);
    }).catch(function () {
      shell.detail.textContent = 'Could not load this chapter.';
    });
  }
  function renderBookAll(entries, chapters) {
    document.getElementById('tp-title').textContent = 'Baseline Book';
    document.getElementById('tp-note').textContent = 'All the normal chapters in one book. Scroll between chapters; click a chapter heading to open or close its part. Click a topic to open its test. Mastered = 80%+ correct.';
    var shell = bookShell();
    shell.detail.innerHTML = '';
    Promise.all(chapters.map(function (ch) {
      return chapterTopics(entries, ch).then(function (topics) { return { ch: ch, topics: topics }; });
    })).then(function (parts) {
      shell.bookBox.innerHTML = parts.map(function (p) {
        return '<h2 class="tp-ch-head" data-ch="' + p.ch + '">Chapter ' + p.ch + (String(p.ch) === '1' ? ' — New Chapter 1' : '') + '</h2>' +
          '<div class="tp-ch-body" data-ch="' + p.ch + '"><p class="tp-detail-counts">' + standingLine(p.topics) + '</p>' + sectionsHTML(p.topics, p.ch) + '</div>';
      }).join('');
      shell.bookBox.querySelectorAll('.tp-ch-head').forEach(function (h) {
        h.addEventListener('click', function () {
          var body = shell.bookBox.querySelector('.tp-ch-body[data-ch="' + h.getAttribute('data-ch') + '"]');
          if (body) body.style.display = body.style.display === 'none' ? '' : 'none';
        });
      });
      // Return landing (Damoni, Dec 2, 2026): a finished test sends
      // him back with ?open=<chapter>&topic=<name> — scroll that
      // chapter's part into view and flash the tested topic's row so
      // he lands on the updated %.
      var openCh = params.get('open');
      if (openCh) {
        var head = shell.bookBox.querySelector('.tp-ch-head[data-ch="' + openCh + '"]');
        var body2 = shell.bookBox.querySelector('.tp-ch-body[data-ch="' + openCh + '"]');
        if (body2) body2.style.display = '';
        if (head) setTimeout(function () { head.scrollIntoView({ block: 'start' }); }, 60);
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

  function renderChapter(es, ch, macro) {
    var _svg = document.getElementById('tp-pie');
    if (_svg) _svg.style.display = '';
    var _hint = document.querySelector('.tp-center-hint');
    if (_hint) _hint.hidden = false;
    var _book = document.getElementById('tp-book');
    if (_book && _book.parentNode) _book.parentNode.removeChild(_book);
    document.getElementById('tp-title').textContent = 'Chapter ' + ch + ' \u2014 Topics';
    document.getElementById('tp-note').textContent = 'Status from your latest attempt on each topic \u2014 a topic run or a full set run, whichever is newer. Mastered = 80%+ correct. The % is your mastered share. A set\u2019s panel has a \u201CDone with this slice\u201D button: it marks the whole set complete, and it stands until you tap it again.';
    document.getElementById('tp-main').hidden = false;
    if (macro) {
      var mb = document.createElement('p');
      mb.innerHTML = '<a class="tp-practice" href="exam.html?exam=' + encodeURIComponent(macro.file) + '">Chapter ' + ch + ' macro exam \u2014 all questions</a>';
      document.getElementById('tp-main').insertBefore(mb, document.getElementById('tp-main').children[1]);
    }
    if (String(ch) === '1') {
      var dg = document.createElement('p');
      dg.innerHTML = '<a class="tp-practice" href="diagnostic.html">Chapter 1 \u2014 Diagnostic \u2014 every question, with comment sheets</a>';
      document.getElementById('tp-main').insertBefore(dg, document.getElementById('tp-main').children[1]);
    }
    Promise.all(es.map(function (e) {
      return fetch(e.file, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        return { entry: e, questions: d.questions || [] };
      }).catch(function () { return { entry: e, questions: [] }; });
    })).then(function (groups) {
      buildChapter(groups, ch);
    });
  }

  function buildChapter(groups, ch) {
    // Recompute a group's counts / done / pct from its topics' current
    // statuses. Used at build time and again when "Done with this slice"
    // is tapped (the manual mark forces pct to 100).
    function recount(g) {
      g.counts = { 'Mastered': 0, 'Learning': 0, 'Ready to Learn': 0 };
      g.topics.forEach(function (t) { g.counts[t.status]++; });
      g.done = g.counts['Mastered'];
      g.pct = g.topics.length ? Math.round(100 * g.done / g.topics.length) : 0;
      if (g.isTextbook) {
        var tb = (hist[g.entry.file] || [])[0];
        g.pct = (tb && tb.total) ? Math.round(100 * (tb.score || 0) / tb.total) : 0;
      }
      if (g.manualDone) g.pct = 100;
    }
    groups.forEach(function (g, gi) {
      g.color = PALETTE[gi % PALETTE.length];
      g.name = shortTitle(g.entry);
      g.isTextbook = /textbook/.test(g.entry.file);
      var per = statusFor(g.entry.file, g.questions);
      var byTopic = {};
      g.questions.forEach(function (q) {
        if (!q.topic) return;
        var t = byTopic[q.topic] || (byTopic[q.topic] = { name: q.topic, n: 0, topic_n: q.topic_n || 0 });
        t.n++;
      });
      g.topics = Object.keys(byTopic).map(function (k) { return byTopic[k]; }).sort(function (a, b) { return a.topic_n - b.topic_n; });
      g.topics.forEach(function (t) {
        var s = per && per[t.name];
        if (!s) { t.status = 'Ready to Learn'; t.flagged = 0; }
        else {
          t.flagged = s.flagged;
          t.status = (s.correct / s.n) >= 0.8 ? 'Mastered' : 'Learning';
        }
      });
      if (g.isTextbook) {
        var attempted = (hist[g.entry.file] || []).length > 0;
        g.topics = [{ name: 'All textbook case questions', n: g.questions.length, topic_n: 0, status: attempted ? 'Learning' : 'Ready to Learn', flagged: 0, all: true }];
      }
      // Snapshot the attempt-based status of every topic (the undo target),
      // then apply any manual "Done with this slice" marks, topic by topic.
      g.topics.forEach(function (t) {
        t._auto = t.status;
        // (sliceDone marks no longer raise status — attempts only, Dec 2, 2026.)
      });
      g.manualDone = g.topics.length > 0 && g.topics.every(function (t) { return sliceIsDone(g.entry.file, t.name); });
      recount(g);
    });

    var totalTopics = groups.reduce(function (s, g) { return s + g.topics.length; }, 0);
    var realTopics = groups.reduce(function (s, g) { return s + (g.isTextbook ? 0 : g.topics.length); }, 0);
    var masteredTopics = 0;
    var doneTopics = 0;
    function refreshTotals() {
      masteredTopics = 0;
      groups.forEach(function (g) { if (g.isTextbook) return; masteredTopics += g.counts['Mastered']; });
      doneTopics = masteredTopics;
    }
    refreshTotals();

    // Up next: first Learning topic, else first Ready topic
    function renderUpNext() {
      var up = null;
      ['Learning', 'Ready to Learn'].forEach(function (want) {
        if (up) return;
        groups.forEach(function (g) { if (up) return; g.topics.forEach(function (t) { if (!up && t.status === want && !t.all) up = { g: g, t: t }; }); });
      });
      var upEl = document.getElementById('tp-upnext');
      if (up) {
        upEl.hidden = false;
        upEl.innerHTML = 'UP NEXT: <strong>' + esc(up.t.name) + '</strong> \u00B7 ' + esc(up.g.name) +
          ' <a class="tp-practice" href="exam.html?exam=' + encodeURIComponent(up.g.entry.file) + '&topic=' + encodeURIComponent(up.t.name) + '">Practice</a>';
      } else {
        upEl.hidden = true;
        upEl.innerHTML = '';
      }
    }
    renderUpNext();

    // Pie
    var svg = document.getElementById('tp-pie');
    var CX = 210, CY = 210, R = 198;
    function pieHtml() {
      var a = -Math.PI / 2;
      var parts = [];
      groups.forEach(function (g, gi) {
        var span = totalTopics ? (Math.PI * 2) * (g.topics.length / totalTopics) : 0;
        var order = [['Mastered', g.color], ['Learning', tint(g.color, 0.45)], ['Ready to Learn', tint(g.color, 0.82)]];
        var cur = a;
        order.forEach(function (o) {
          if (!g.counts[o[0]]) return;
          var sub = span * (g.counts[o[0]] / g.topics.length);
          parts.push('<path d="' + wedge(CX, CY, R, cur, cur + sub) + '" fill="' + o[1] + '" stroke="#fff" stroke-width="2" data-group="' + gi + '"><title>' + esc(g.name) + '</title></path>');
          cur += sub;
        });
        a += span;
      });
      parts.push('<circle cx="' + CX + '" cy="' + CY + '" r="80" fill="#fff" stroke="#cbd5e1" stroke-width="2" id="tp-center-bg"></circle>');
      parts.push('<text id="tp-center-num" x="' + CX + '" y="' + (CY - 2) + '" text-anchor="middle" font-size="40" font-weight="700" fill="#0f172a"></text>');
      parts.push('<text id="tp-center-lab" x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle" font-size="14" fill="#475569"></text>');
      return parts.join('');
    }
    svg.innerHTML = pieHtml();

    // Interaction state: preview = slice under the pointer; locked = tapped slice.
    var preview = -1, locked = -1, mi = 0;
    function active() { return preview >= 0 ? preview : locked; }

    function drawCenter() {
      var num = document.getElementById('tp-center-num');
      var lab = document.getElementById('tp-center-lab');
      var gi = active();
      if (gi >= 0) {
        var g = groups[gi];
        num.textContent = g.pct + '%';
        num.setAttribute('fill', g.color);
        lab.textContent = g.name;
        return;
      }
      num.setAttribute('fill', '#0f172a');
      var modes = [
        [doneTopics, 'topics done'],
        [masteredTopics, 'mastered'],
        [(realTopics ? Math.round(100 * doneTopics / realTopics) : 0) + '%', 'done']
      ];
      num.textContent = modes[mi][0];
      lab.textContent = modes[mi][1] + ' of ' + realTopics + ' topics';
    }

    function renderDetail() {
      var box = document.getElementById('tp-detail');
      var gi = active();
      if (gi < 0) {
        var mc = 0, lc = 0, rc = 0;
        groups.forEach(function (g) { if (g.isTextbook) return; mc += g.counts['Mastered']; lc += g.counts['Learning']; rc += g.counts['Ready to Learn']; });
        box.innerHTML = '<p class="tp-detail-head">Whole chapter</p>' +
          '<p class="tp-detail-counts"><span style="color:#15803d">Mastered ' + mc + '</span> \u00B7 <span style="color:#f59e0b">Learning ' + lc + '</span> \u00B7 <span style="color:#2563eb">Ready ' + rc + '</span></p>' +
          '<p class="tp-detail-hint">Move around the circle \u2014 only the section you touch shows its topics.</p>';
        return;
      }
      var g = groups[gi], c = g.counts;
      var html = '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + g.color + '"></span> ' + esc(g.name) +
        (locked >= 0 ? ' <button type="button" class="tp-reset" id="tp-reset">Whole chapter</button>' : '') + '</p>' +
        '<p class="tp-detail-counts"><span style="color:' + g.color + ';font-weight:700">' + g.pct + '% done</span> \u00B7 <span style="color:#15803d">Mastered ' + c['Mastered'] + '</span> \u00B7 <span style="color:#f59e0b">Learning ' + c['Learning'] + '</span> \u00B7 <span style="color:#2563eb">Ready ' + c['Ready to Learn'] + '</span></p>';
      html += '<p class="tp-detail-counts"><button type="button" id="tp-done-btn">' + (g.manualDone ? '\u2713 Done with this slice \u2014 tap to undo' : 'Done with this slice') + '</button></p>';
      html += '<p class="tp-detail-counts"><a class="tp-practice" href="notepad.html?exam=' + encodeURIComponent(g.entry.file) + '">This set\'s Notepad</a> \u00B7 <a class="tp-practice" href="quality.html?exam=' + encodeURIComponent(g.entry.file) + '">This set\'s Quality review</a></p>';
      if (!g.isTextbook) {
        html += '<div class="tp-topic-row"><span class="tp-topic-name">Full set exam</span><span class="tp-topic-meta">every topic in this set</span><a class="tp-practice" href="exam.html?exam=' + encodeURIComponent(g.entry.file) + '">Start</a></div>';
      }
      ['Mastered', 'Learning', 'Ready to Learn'].forEach(function (st) {
        var ts = g.topics.filter(function (x) { return x.status === st; });
        if (!ts.length) return;
        html += '<p class="tp-detail-group" style="color:' + STATUS[st] + '">' + st + '</p>';
        ts.forEach(function (x) {
          var href = 'exam.html?exam=' + encodeURIComponent(g.entry.file) + (x.all ? '' : '&topic=' + encodeURIComponent(x.name));
          html += '<div class="tp-topic-row"><span class="tp-topic-name">' + esc(x.name) + (x.flagged ? ' <span class="tp-flag">\u2605 ' + x.flagged + '</span>' : '') + '</span><span class="tp-topic-meta">' + x.n + ' questions</span><a class="tp-practice" href="' + href + '">Practice</a></div>';
        });
      });
      box.innerHTML = html;
      var rb = document.getElementById('tp-reset');
      if (rb) rb.addEventListener('click', function () { locked = -1; preview = -1; draw(); });
      var dBtn = document.getElementById('tp-done-btn');
      if (dBtn) dBtn.addEventListener('click', function () {
        var nowDone = !g.manualDone;
        g.topics.forEach(function (t) {
          setSliceDone(g.entry.file, t.name, nowDone);
          t.status = nowDone ? 'Mastered' : t._auto;
        });
        g.manualDone = nowDone;
        recount(g);
        refreshTotals();
        svg.innerHTML = pieHtml();
        renderUpNext();
        draw();
      });
    }

    function draw() {
      var gi = active();
      svg.querySelectorAll('path[data-group]').forEach(function (p) {
        p.style.opacity = (gi < 0 || +p.getAttribute('data-group') === gi) ? '1' : '0.3';
      });
      drawCenter();
      renderDetail();
    }

    function sliceFromEvent(ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute('data-group') !== null) return +t.getAttribute('data-group');
      return -2; // center or background
    }
    svg.addEventListener('pointermove', function (ev) {
      var gi = sliceFromEvent(ev);
      if (gi >= 0 && gi !== preview) { preview = gi; draw(); }
    });
    svg.addEventListener('pointerleave', function () {
      if (preview >= 0) { preview = -1; draw(); }
    });
    svg.addEventListener('click', function (ev) {
      if (ev.target.id === 'tp-center-bg' || ev.target.id === 'tp-center-num' || ev.target.id === 'tp-center-lab') {
        if (active() >= 0) { locked = -1; preview = -1; draw(); }
        else { mi = (mi + 1) % 3; drawCenter(); }
        return;
      }
      var gi = sliceFromEvent(ev);
      if (gi >= 0) { locked = (locked === gi) ? -1 : gi; preview = -1; draw(); }
    });

    draw();
  }
})();
