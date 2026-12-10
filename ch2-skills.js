// ch2-skills.js — Chapter 2 Skill Sheets, Chapter 2 ONLY (ch=2, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch11-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the two transcribed Chapter 2 skill drills and skill evaluation
// sheets (AAOS 12e, Workforce Safety and Wellness). There is NO MCQ:
// transcription only. Evaluation sheets grade each step Pass/Fail
// (First Test / Retest). No point values, totals, time limits, or
// critical criteria.
// This file never writes to the 'nremt1-ch2' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 2) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;
// ---- Transcribed Chapter 2 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 2 — Workforce Safety and Wellness.) Each skill has a
// Skill Drill and a Skill Evaluation Sheet. Where the evaluation steps
// differ from the drill, both are shown. Where they are the same, the
// drill steps are shown once and the evaluation sheet is noted as grading
// each step Pass/Fail. Each evaluation sheet also carries a Task line and
// First Test / Retest Pass-Fail columns with Evaluator/Candidate Comments
// lines.
var SKILL_SHEETS = [
{ id: '2-1', title: 'Proper Glove Removal Technique', task: 'Remove gloves.', drill: [
"Partially remove the first glove by pinching at the wrist. Be careful to touch only the outside of the glove.",
"Remove the second glove by pinching the exterior with your partially gloved hand.",
"Pull the second glove inside out toward the fingertips.",
"Grasp both gloves with your free hand, touching only the clean, interior surfaces."
] },
{ id: '2-2', title: 'Managing a Potential Exposure', task: 'Manage potential exposure.', drill: [
"En route to the scene, make sure that PPE is out and available.",
"On arrival, identify and address safety hazards, then perform a rapid scan of the patient, noting whether any blood or body fluids are present. Select the proper PPE according to the tasks you are likely to perform. Typically, gloves and protective eyewear will be used for all patient contacts."
], evalSteps: [
"En route to the scene, make sure that PPE is out and available.",
"On arrival, make sure the scene is safe to enter. Obtain information about possible airborne diseases before making entry, if possible. Then perform a rapid scan of the patient, noting whether any blood or body fluids are present. Select the proper PPE according to the tasks you are likely to perform. Typically, gloves will be used for all patient contacts."
] }
];
// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch2-skill-return'); } catch (e) { pendingReturn = null; }
function sectionLabel(q) {
var s = (q.source || '').trim();
if (!s) return 'Questions';
var m = s.match(/^(.+?) \u2014 (?:Chapter \d+|Set \d+)$/);
var base = m ? m[1] : s;
if (base === 'Case Study' || base === 'Case Studies') return 'Case Study';
if (base === 'Assessment in Action') return 'Assessment in Action';
if (base === 'Flashcards' || base === 'Flashcard Slides') return 'Flashcards';
if (base === 'Navigate Exam') return 'Navigate Exam';
return base;
}
function sectionRank(l) {
if (l === 'Case Study' || l === 'Case Studies') return 0;
if (l === 'Assessment in Action') return 1;
if (l === 'Flashcards' || l === 'Flashcard Slides') return 2;
if (l === 'Navigate Exam') return 3;
return 99;
}
function orderedSections(list) {
var out = [];
list.forEach(function (q) {
var l = sectionLabel(q);
if (out.indexOf(l) === -1) out.push(l);
});
out.sort(function (a, b) { return sectionRank(a) - sectionRank(b); });
return out;
}
function readStateEntries() {
var st = {};
try { st = JSON.parse(localStorage.getItem('nremt1-ch2')) || {}; } catch (e) { st = {}; }
return st.entries || {};
}
function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch2-cases.json')
.then(function (r) { return r.json(); })
.then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = qs.filter(function (q, i) { return !entries['nremt-ch2-cases.json|' + i]; });
skillSections = orderedSections(toShow);
return skillSections;
})
.catch(function () { return []; });
return skillSectionsPromise;
}
function buildSkillPane() {
var pane = document.createElement('div');
pane.className = 'tp-sec';
pane.dataset.ch2SkillPane = '';
var h = document.createElement('h2');
h.textContent = 'Skill Sheets \u2014 Chapter 2';
pane.appendChild(h);
var intro = document.createElement('p');
intro.className = 'tp-sec-intro';
intro.textContent = 'Chapter 2 \u2014 Workforce Safety and Wellness. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(intro);
SKILL_SHEETS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.dataset.ch2Skill = skill.id;
var t = document.createElement('h3');
t.textContent = skill.id + ' ' + skill.title;
card.appendChild(t);
var task = document.createElement('p');
task.textContent = 'Task: ' + skill.task;
card.appendChild(task);
var dh = document.createElement('h3');
dh.textContent = 'Skill Drill';
card.appendChild(dh);
var dol = document.createElement('ol');
skill.drill.forEach(function (step) {
var li = document.createElement('li');
li.textContent = step;
dol.appendChild(li);
});
card.appendChild(dol);
var eh = document.createElement('h3');
eh.textContent = 'Skill Evaluation Sheet';
card.appendChild(eh);
if (skill.evalSteps) {
var eol = document.createElement('ol');
skill.evalSteps.forEach(function (step) {
var li = document.createElement('li');
li.textContent = step;
eol.appendChild(li);
});
card.appendChild(eol);
var en = document.createElement('p');
en.textContent = 'Each step is graded Pass/Fail.';
card.appendChild(en);
} else {
var same = document.createElement('p');
same.textContent = 'Same steps as the Skill Drill above; each step is graded Pass/Fail.';
card.appendChild(same);
}
if (skill.note) {
var n = document.createElement('p');
n.textContent = skill.note;
card.appendChild(n);
}
pane.appendChild(card);
});
return pane;
}
function showSkillPane() {
ensureTabsForSkill();
listEl.innerHTML = '';
listEl.appendChild(buildSkillPane());
var y = tabsEl.getBoundingClientRect().top + window.scrollY - 8;
window.scrollTo(0, y);
}
function makeTab(label, selected, onClick) {
var b = document.createElement('button');
b.type = 'button';
b.className = 'ml-tab';
b.setAttribute('role', 'tab');
b.textContent = label;
b.setAttribute('aria-selected', selected ? 'true' : 'false');
b.addEventListener('click', onClick);
return b;
}
function makeSkillTab(selected) {
var b = makeTab('Skill Sheets', selected, function () {
if (skillActive) return;
skillActive = true;
showSkillPane();
});
b.setAttribute('data-ch2-skill', '1');
return b;
}
function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch2-skill-pane]')) {
try { sessionStorage.setItem('ch2-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch2-real', '1');
return b;
}
function rebuildHiddenTabs() {
tabsEl.innerHTML = '';
tabsEl.hidden = false;
if (skillSections && skillSections.length) {
skillSections.forEach(function (label) { tabsEl.appendChild(makeRealTab(label, false)); });
}
tabsEl.appendChild(makeSkillTab(skillActive));
}
function bindRealTabs() {
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
if (b.hasAttribute('data-ch2-skill') || b.hasAttribute('data-ch2-bound')) return;
b.setAttribute('data-ch2-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch2-skill-pane]')) {
// The shared script returns early because this section was
// already active; render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch2-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch2-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}
function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch2-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch2-skill') ? 'true' : 'false');
});
bindRealTabs();
}
function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch2-skill-pane]')) {
listEl.innerHTML = '';
listEl.appendChild(buildSkillPane());
}
return;
}
bindRealTabs();
if (tabsEl.hidden) {
rebuildHiddenTabs();
}
if (skillSections === null) loadSections().then(function () { sync(); });
else {
if (!tabsEl.querySelector('[data-ch2-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch2-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch2-skill')) {
pendingReturn = null;
btns[i].click();
break;
}
}
}
}
var observer = new MutationObserver(function () { sync(); });
observer.observe(tabsEl, { childList: true });
observer.observe(listEl, { childList: true });
sync();
})();
