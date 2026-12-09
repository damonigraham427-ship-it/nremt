// ch14-skills.js — Chapter 14 Skill Sheets, Chapter 14 ONLY (ch=14, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch11-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the six transcribed Chapter 14 skill drills and skill evaluation
// sheets (AAOS 12e, BLS Resuscitation). There is NO MCQ: transcription only.
// Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point
// values, totals, time limits, or critical criteria.
// This file never writes to the 'nremt1-ch14' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 14) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;
// ---- Transcribed Chapter 14 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 14 — BLS Resuscitation.) Each skill has a Skill Drill
// and a Skill Evaluation Sheet. Where the evaluation steps differ from the
// drill, both are shown. Where they are the same, the drill steps are shown
// once and the evaluation sheet is noted as grading each step Pass/Fail.
// Each evaluation sheet also carries a Task line and First Test / Retest
// Pass-Fail columns with Evaluator/Candidate Comments lines.
var SKILL_SHEETS = [
{ id: '14-1', title: 'Performing Chest Compressions', task: 'Perform chest compressions.', drill: [
"Take standard precautions. Place the heel of one hand on the center of the chest (lower half of the sternum).",
"Place the heel of your other hand over the first hand.",
"With your arms straight, lock your elbows and position your shoulders directly over your hands. Depress the sternum at a rate of 100 to 120 compressions per minute, and to a depth of 2 to 2.4 inches (5 to 6 cm) using a downward movement. Allow the chest to return to its normal position; do not lean on the chest between compressions. Compression and relaxation should be of equal duration."
], evalSteps: [
"Take standard precautions. Place the heel of one hand on the center of the chest (lower half of the sternum).",
"Place the heel of your other hand over the first hand.",
"With your arms straight, lock your elbows and position your shoulders directly over your hands. Depress the sternum at a rate of 100 to 120 compressions per minute, and to a depth of 2 to 2.4 inches (5 to 6 cm) using a direct downward movement. Allow the chest to return to its normal position; do not lean on the chest between compressions. Compression and relaxation should be of equal duration."
] },
{ id: '14-2', title: 'Performing One-Rescuer Adult CPR', task: 'Perform one-rescuer adult CPR.', drill: [
"Take standard precautions. Establish unresponsiveness and call for help. Use your mobile phone if needed.",
"Check for breathing and a carotid pulse for no more than 10 seconds.",
"If breathing and pulse are absent, then perform CPR until an AED is available. Give 30 chest compressions at a rate of 100 to 120 per minute.",
"Open the airway according to your suspicion of spinal injury.",
"Give two ventilations of 1 second each and observe for visible chest rise. Continue cycles of 30 chest compressions and two ventilations until additional personnel arrive or the patient starts to move."
], evalSteps: [
"Take standard precautions. Establish unresponsiveness and call for help. Use your mobile phone, if needed.",
"Check for breathing and a carotid pulse for no more than 10 seconds.",
"If breathing and pulse are absent, then perform CPR until an AED is available. Give 30 chest compressions at a rate of 100 to 120 per minute.",
"Open the airway according to your suspicion of spinal injury.",
"Give two ventilations of 1 second each and observe for visible chest rise. Continue cycles of 30 chest compressions and two ventilations until additional personnel arrive or the patient starts to move."
] },
{ id: '14-3', title: 'Performing Two-Rescuer Adult CPR', task: 'Perform two-rescuer adult CPR.', drill: [
"Take standard precautions. Establish unresponsiveness and take positions.",
"Check for breathing and a carotid pulse.",
"Begin CPR, starting with chest compressions. Give 30 chest compressions at a rate of 100 to 120 per minute. If the AED is available, then apply it and follow the voice prompts.",
"Open the airway according to your suspicion of spinal injury."
], evalSteps: [
"Take standard precautions. Establish unresponsiveness and take positions.",
"Check for breathing and a carotid pulse for no more than 10 seconds.",
"Begin CPR, starting with chest compressions. Give 30 chest compressions at a rate of 100 to 120 per minute. If the AED is available, then apply it and follow the voice prompts.",
"Open the airway according to your suspicion of spinal injury.",
"Give two ventilations of 1 second each and observe for visible chest rise. Continue cycles of 30 chest compressions and two ventilations (switch roles every five cycles [2 minutes]) until ALS providers take over or the patient starts to move. Reanalyze the patient's cardiac rhythm with the AED every 2 minutes and deliver a shock if indicated."
] },
{ id: '14-4', title: 'Performing Infant Chest Compressions', task: 'Perform infant chest compressions.', drill: [
"Take standard precautions. Position the infant on a firm surface while maintaining the airway. Place two fingers in the middle of the sternum with one finger just below the nipple line.",
"Use two fingers to compress the chest at least one-third its depth at a rate of 100 to 120 per minute. Allow the sternum to return to its normal position between compressions."
], evalSteps: [
"Take standard precautions. Position the infant on a firm surface while maintaining the airway. Place two fingers in the middle of the sternum with one finger just below the nipple line. If two rescuers are performing CPR, use the two-thumb-encircling-hands technique.",
"Use two fingers to compress the chest at least one-third its depth at a rate of 100 to 120 per minute. Allow the sternum to return to its normal position between compressions."
] },
{ id: '14-5', title: 'Performing CPR on a Child', task: 'Perform CPR on a child.', drill: [
"Take standard precautions. Place the child on a firm surface. Identify the location for hand placement, as shown here. Place the heel of one or two hands in the center of the chest, in between the nipples, avoiding the xiphoid process.",
"Compress the chest at least one-third the anterior-posterior diameter of the chest at a rate of 100 to 120 times/min. Coordinate compressions with ventilations in a 30:2 ratio (one rescuer) or 15:2 (two rescuers), pausing for two ventilations. Reassess for a pulse after 2 minutes. If there is no pulse and an AED is available, then resume CPR and apply the AED pads.",
"If the child regains a pulse of greater than 60 beats/min and resumes effective breathing, then place him or her in a position that allows for frequent reassessment of the airway and vital signs during transport."
], evalSteps: [
"Take standard precautions. Place the child on a firm surface. Identify the location for hand placement, as shown here. Place the heel of one or two hands in the center of the chest, in between the nipples, avoiding the xiphoid process.",
"Compress the chest at least one-third the anterior-posterior diameter of the chest at a rate of 100 to 120 times/min. Coordinate compressions with ventilations in a 30:2 ratio (one rescuer) or 15:2 (two rescuers), pausing for two ventilations. Reassess for a pulse after 2 minutes. If there is no pulse and an AED is available, then resume CPR and apply the AED pads.",
"If the child regains a pulse of greater than 60 beats/min and resumes effective breathing, then place the child in a position that allows for frequent reassessment of the airway and vital signs during transport."
] },
{ id: '14-6', title: 'Removing a Foreign Body Airway Obstruction in an Unresponsive Child', task: 'Remove a foreign body airway obstruction in an unresponsive child.', drill: [
"Take standard precautions. Position the child on a firm, flat surface.",
"Perform chest compressions using the same landmark as you would for CPR.",
"Open the airway and look inside the mouth.",
"If an object is visible and can easily be removed, then remove it with your fingers and attempt rescue breathing.",
"If you do not see an object in the mouth, then resume chest compressions. Continue the sequence of chest compressions, opening the airway, and looking inside the mouth until the obstruction is relieved or ALS providers take over."
], evalSteps: [
"Take standard precautions. Position the child on a firm, flat surface.",
"Perform chest compressions using the same landmark as you would for CPR.",
"Open the airway and look inside the mouth.",
"If an object is visible and can easily be removed, then remove it with your fingers and attempt rescue breathing.",
"If you do not see an object in the mouth, then resume chest compressions. Continue the sequence of chest compressions, opening the airway, and looking inside the mouth until the obstruction is relieved or ALS providers take over."
] }
];
// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch14-skill-return'); } catch (e) { pendingReturn = null; }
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
try { st = JSON.parse(localStorage.getItem('nremt1-ch14')) || {}; } catch (e) { st = {}; }
return st.entries || {};
}
function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch14-cases.json')
.then(function (r) { return r.json(); })
.then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = qs.filter(function (q, i) { return !entries['nremt-ch14-cases.json|' + i]; });
skillSections = orderedSections(toShow);
return skillSections;
})
.catch(function () { return []; });
return skillSectionsPromise;
}
function buildSkillPane() {
var pane = document.createElement('div');
pane.className = 'tp-sec';
pane.dataset.ch14SkillPane = '';
var h = document.createElement('h2');
h.textContent = 'Skill Sheets \u2014 Chapter 14';
pane.appendChild(h);
var intro = document.createElement('p');
intro.className = 'tp-sec-intro';
intro.textContent = 'Chapter 14 \u2014 BLS Resuscitation. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(intro);
SKILL_SHEETS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.dataset.ch14Skill = skill.id;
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
b.setAttribute('data-ch14-skill', '1');
return b;
}
function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch14-skill-pane]')) {
try { sessionStorage.setItem('ch14-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch14-real', '1');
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
if (b.hasAttribute('data-ch14-skill') || b.hasAttribute('data-ch14-bound')) return;
b.setAttribute('data-ch14-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch14-skill-pane]')) {
// The shared script returns early because this section was
// already active; render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch14-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch14-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}
function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch14-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch14-skill') ? 'true' : 'false');
});
bindRealTabs();
}
function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch14-skill-pane]')) {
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
if (!tabsEl.querySelector('[data-ch14-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch14-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch14-skill')) {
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
