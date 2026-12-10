// ch34-skills.js — Chapter 34 Skill Sheets, Chapter 34 ONLY (ch=34, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch11-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the transcribed Chapter 34 skill drill and skill evaluation
// sheet (AAOS 12e, Obstetrics and Neonatal Care). There is NO MCQ: transcription only.
// Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point
// values, totals, time limits, or critical criteria.
// This file never writes to the 'nremt1-ch34' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 34) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;
// ---- Transcribed Chapter 34 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 34 \u2014 Obstetrics and Neonatal Care.) The skill has a
// Skill Drill and a Skill Evaluation Sheet. Where the evaluation steps
// differ from the drill, both are shown. Where they are the same, the drill
// steps are shown once and the evaluation sheet is noted as grading each
// step Pass/Fail. Each evaluation sheet also carries a Task line and First
// Test / Retest Pass-Fail columns with Evaluator/Candidate Comments lines.
var SKILL_SHEETS = [
{ id: '34-1', title: 'Delivering the Newborn', task: 'Deliver the newborn.', drill: [
"Crowning is the definitive sign that delivery is imminent, and transport should be delayed until after the child has been born.",
"Use your hands to support the bony parts of the head as it emerges. The child's body will naturally rotate to the right or left at this point in the delivery. Continue to support the head to allow it to turn in the same direction.",
"As the upper shoulder appears, guide the head down slightly to deliver the shoulder.",
"Support the head and upper body as the lower shoulder delivers, guide the head up if needed.",
"Handle the newborn firmly but gently, support the head and keep the neck in a neutral position to maintain the airway. Consider placing the newborn on the mother's abdomen with the umbilical cord still intact, allow skin-to-skin contact to warm the newborn. Otherwise, keep the newborn approximately at the level of the vagina until the cord has been cut.",
"After delivery and prior to cutting the cord, if the child is gurgling or shows other signs of respiratory distress, suction the mouth and oropharynx gently with a bulb syringe to clear any amniotic fluid and ease the infant's initiation of air exchange.",
"Wait 30 to 60 seconds for the umbilical cord to stop pulsing. Place a clamp on the cord. Place a second clamp 2 to 3 inches away from the first.",
"Cut between the clamps.",
"Allow the placenta to deliver itself. Do not pull on the cord to speed delivery."
], evalSteps: [
"Crowning is the definitive sign that delivery is imminent, and transport should be delayed until after the child has been born.",
"Use your hands to support the bony parts of the head as it emerges. The child's body will naturally rotate to the right or left at this point in the delivery. Continue to support the head to allow it to turn in the same direction.",
"As the upper shoulder appears, guide the head down slightly by applying gentle downward traction to deliver the shoulder.",
"Support the head and upper body as the lower shoulder delivers, guide the head up if needed.",
"Handle the newborn firmly but gently, support the head and keep the neck in a neutral position to maintain the airway. Consider placing the newborn on the mother's abdomen with the umbilical cord still intact, allow skin-to-skin contact to warm the newborn. Otherwise, keep the newborn approximately at the level of the vagina until the cord has been cut.",
"After delivery and prior to cutting the cord, if the child is gurgling or shows other signs of respiratory distress, suction the mouth and oropharynx to clear any amniotic fluid and ease the infant's initiation of air exchange.",
"Wait for the umbilical cord to stop pulsing. Place a clamp on the cord. Milk the blood from a small section of the cord on the placental side of the clamp. Place a second clamp 2 to 3 inches (5 to 8 cm) away from the first.",
"Cut between the clamps.",
"Allow the placenta to deliver itself. Do not pull on the cord to speed delivery."
] }
];
// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch34-skill-return'); } catch (e) { pendingReturn = null; }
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
try { st = JSON.parse(localStorage.getItem('nremt1-ch34')) || {}; } catch (e) { st = {}; }
return st.entries || {};
}
function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch34-cases.json')
.then(function (r) { return r.json(); })
.then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = qs.filter(function (q, i) { return !entries['nremt-ch34-cases.json|' + i]; });
skillSections = orderedSections(toShow);
return skillSections;
})
.catch(function () { return []; });
return skillSectionsPromise;
}
function buildSkillPane() {
var pane = document.createElement('div');
pane.className = 'tp-sec';
pane.dataset.ch34SkillPane = '';
var h = document.createElement('h2');
h.textContent = 'Skill Sheets \u2014 Chapter 34';
pane.appendChild(h);
var intro = document.createElement('p');
intro.className = 'tp-sec-intro';
intro.textContent = 'Chapter 34 \u2014 Obstetrics and Neonatal Care. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(intro);
SKILL_SHEETS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.dataset.ch34Skill = skill.id;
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
b.setAttribute('data-ch34-skill', '1');
return b;
}
function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch34-skill-pane]')) {
try { sessionStorage.setItem('ch34-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch34-real', '1');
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
if (b.hasAttribute('data-ch34-skill') || b.hasAttribute('data-ch34-bound')) return;
b.setAttribute('data-ch34-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch34-skill-pane]')) {
// The shared script returns early because this section was
// already active; render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch34-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch34-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}
function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch34-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch34-skill') ? 'true' : 'false');
});
bindRealTabs();
}
function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch34-skill-pane]')) {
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
if (!tabsEl.querySelector('[data-ch34-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch34-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch34-skill')) {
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
