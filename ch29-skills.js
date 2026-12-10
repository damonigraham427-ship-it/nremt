// ch29-skills.js — Chapter 29 Skill Sheets, Chapter 29 ONLY (ch=29, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch11-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the six transcribed Chapter 29 skill drills and skill evaluation
// sheets (AAOS 12e, Head and Spine Injuries). There is NO MCQ: transcription only.
// Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point
// values, totals, time limits, or critical criteria.
// This file never writes to the 'nremt1-ch29' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 29) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;
// ---- Transcribed Chapter 29 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 29 — Head and Spine Injuries.) Each skill has a Skill Drill
// and a Skill Evaluation Sheet. Where the evaluation steps differ from the
// drill, both are shown. Where they are the same, the drill steps are shown
// once and the evaluation sheet is noted as grading each step Pass/Fail.
// Each evaluation sheet also carries a Task line and First Test / Retest
// Pass-Fail columns with Evaluator/Candidate Comments lines.
var SKILL_SHEETS = [
{ id: "29-1", title: "Performing Manual In-Line Stabilization", task: "Perform manual in-line stabilization.", drill: [
"Take standard precautions. Kneel behind the patient and firmly place your hands around the base of the skull on either side.",
"Support the lower jaw with your index and long fingers, and the head with your palms. Gently lift the head into a neutral, eyes forward position, aligned with the torso. Do not move the head or neck excessively, forcefully, or rapidly.",
"Continue to manually support the head while your partner places a rigid cervical collar around the neck. Maintain manual support until you have completely secured the patient to a backboard."
] },
{ id: "29-2", title: "Application of a Cervical Collar", task: "Apply a cervical collar.", drill: [
"Apply in-line stabilization.",
"Measure the proper collar size.",
"Place the chin support first.",
"Wrap the collar around the neck and secure the collar.",
"Ensure proper fit and maintain neutral, in-line stabilization until the patient is secured to a backboard."
], evalSteps: [
"Apply in-line stabilization.",
"Measure the proper collar size.",
"Place the chin support first.",
"Wrap the collar around the neck, and secure the collar.",
"Ensure proper fit, and maintain neutral, in-line stabilization until the patient is secured to a backboard."
] },
{ id: "29-3", title: "Securing a Patient to a Long Backboard", task: "Secure a patient to a long backboard.", drill: [
"Apply and maintain manual cervical stabilization. Assess distal functions in all extremities.",
"Apply a cervical collar.",
"Rescuers kneel on one side of the patient and place hands on the far side of the patient.",
"On command, rescuers roll the patient toward themselves, quickly examine the back, slide the backboard under the patient, and roll the patient onto the backboard.",
"Center the patient on the backboard.",
"Secure the upper torso first.",
"Secure the pelvis and upper legs.",
"Begin to secure the patient’s head using a commercial securing device or rolled towels.",
"Place tape or a soft strap across the patient’s forehead to secure the commercial device or towel rolls (do not place the adhesive side of medical duct tape directly onto the patient’s skin or eyebrows)."
], evalSteps: [
"Apply and maintain manual cervical stabilization. Assess distal functions in all extremities.",
"Apply a cervical collar.",
"Rescuers kneel on one side of the patient and place hands on the far side of the patient.",
"On command, rescuers roll the patient toward themselves, quickly examine the back, slide the backboard under the patient, and roll the patient onto the backboard.",
"Center the patient on the backboard.",
"Secure the upper torso first.",
"Secure the pelvis and upper legs.",
"Begin to secure the patient’s head using a commercial immobilization device or rolled towels.",
"Place tape across the patient’s forehead to secure the immobilization device or towel rolls (do not place the adhesive side of medical duct tape directly onto the patient’s skin or eyebrows). Check all straps and readjust as needed. Reassess distal functions in all extremities."
] },
{ id: "29-4", title: "Placing a Patient on a Full-Body Vacuum Mattress", task: "Place a patient on a full-body vacuum mattress.", drill: [
"Place the mattress on a flat surface near the patient, with the head end of the mattress at the patient’s head.",
"Allow air to enter the mattress. Keep the valve stem open until the mattress is soft and pliable.",
"Smooth the mattress. Remove any sharp or bulky items that may damage the mattress.",
"Connect the pump to the mattress.",
"Determine which method you will use to move the patient onto the mattress. If you will use the log roll method, evacuate the mattress until it is partially rigid (this step is not needed if using the scoop stretcher method). The surface should be smooth, and the beads should be spread out as evenly as possible.",
"If using a scoop stretcher, you do not need to partially evacuate the mattress at this stage.",
"Move the patient onto the vacuum mattress using the method you determined during the previous step. Maintain spinal alignment.",
"If the vacuum mattress is partially rigid, open the valve to allow air to enter. Keep the valve open until the mattress is pliable.",
"Conform the mattress to each side of the patient’s head, close to the shoulders but not the top of the head. Continue to hold these \"head blocks\" that you have formed, and have a second person hold up the sides of the mattress to the patient’s hips until the mattress is evacuated of air completely.",
"Secure the patient’s chest, hips, and legs.",
"Secure the patient’s head. Pad any voids at the top of the shoulders.",
"Ensure the patient is as comfortable as possible, then evacuate the remaining air to achieve effective spinal motion restriction.",
"Disconnect the vacuum pump and ensure that the valve is closed or secured.",
"Reassess and adjust the straps around the chest, hips, and legs.",
"Check the patient’s neurovascular status and re-check all straps prior to lifting or moving the patient."
], evalSteps: [
"Place the mattress on a flat surface near the patient, with the head end of the mattress at the patient’s head.",
"Allow air to enter the mattress. Keep the valve stem open until the mattress is soft and pliable.",
"Smooth the mattress. Remove any sharp or bulky items that may damage the mattress.",
"Connect the pump to the mattress.",
"Determine which method you will use to move the patient onto the mattress. If you will use the log roll method, evacuate the mattress until it is partially rigid (this step is not needed if using the scoop stretcher method). The surface should be smooth, and the beads should be spread out as evenly as possible. If using a scoop stretcher, you do not need to partially evacuate the mattress at this stage.",
"Move the patient onto the vacuum mattress using the method you determined during the previous step. Maintain spinal alignment.",
"If the vacuum mattress is partially rigid, open the valve to allow air to enter. Keep the valve open until the mattress is pliable.",
"Conform the mattress to each side of the patient’s head, close to the shoulders but not the top of the head. Continue to hold these “head blocks” that you have formed and have a second person hold up the sides of the mattress to the patient’s hips until the mattress is evacuated of air completely.",
"Secure the patient’s chest, hips, and legs.",
"Secure the patient’s head. Pad any voids at the top of the shoulders.",
"Ensure the patient is as comfortable as possible, then evacuate the remaining to achieve immobilization.",
"Disconnect the vacuum pump and ensure that the valve is closed or secured.",
"Reassess and adjust the straps around the chest, hips, and legs.",
"Check the patient’s neurovascular status, and re-check all straps prior to lifting or moving the patient."
] },
{ id: "29-5", title: "Securing a Patient Found in a Sitting Position", task: "Secure a patient found in a sitting position.", drill: [
"Take standard precautions. Stabilize the head and neck in a neutral, in-line position. Assess pulse, motor, and sensory function in each extremity. Apply a cervical collar.",
"Insert a spinal motion restriction device between the patient’s upper back and the seat.",
"Open the side flaps, and position them around the patient’s torso, snug around the armpits.",
"Secure the upper torso flaps, then the mid-torso flaps.",
"Secure the groin (leg) straps. Check and adjust the torso straps.",
"Pad between the head and the device as needed. Secure the forehead strap and fasten the lower head strap around the cervical collar.",
"Place a long backboard next to the patient’s buttocks, perpendicular to the trunk.",
"Turn and lower the patient onto the long backboard. Lift the patient and slip the long backboard under the securing device.",
"Secure the spinal precaution device and long backboard to each other. Loosen or release the groin straps. Reassess pulse, motor, and sensory function in each extremity."
] },
{ id: "29-6", title: "Removing a Helmet", task: "Remove a helmet.", drill: [
"Kneel at the patient’s head with your partner at one side. Open the face shield to assess airway and breathing. Remove eyeglasses if present.",
"Prevent head movement by placing your hands on either side of the helmet and fingers on the lower jaw. Have your partner loosen the strap.",
"Have your partner place one hand at the angle of the lower jaw and the other at the occiput.",
"Gently slip the helmet about halfway off, then stop.",
"Have your partner slide the hand from the occiput to the back of the head to prevent the head from snapping back.",
"Remove the helmet and stabilize the cervical spine. Apply a cervical collar and secure the patient to a long backboard. Pad as needed to prevent neck flexion or extension."
], evalSteps: [
"Kneel at the patient’s head with your partner at one side. Open the face shield to assess airway and breathing. Remove eyeglasses, if present.",
"Prevent head movement by placing your hands on either side of the helmet and fingers on the lower jaw. Have your partner loosen the strap.",
"Have your partner place one hand at the angle of the lower jaw and the other at the occiput.",
"Gently slip the helmet about halfway off, then stop.",
"Have your partner slide the hand from the occiput to the back of the head to prevent the head from snapping back.",
"Remove the helmet and stabilize the cervical spine. Apply a cervical collar and secure the patient to a long backboard. Pad as needed to prevent neck flexion or extension."
] }
];
// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch29-skill-return'); } catch (e) { pendingReturn = null; }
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
try { st = JSON.parse(localStorage.getItem('nremt1-ch29')) || {}; } catch (e) { st = {}; }
return st.entries || {};
}
function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch29-cases.json')
.then(function (r) { return r.json(); })
.then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = qs.filter(function (q, i) { return !entries['nremt-ch29-cases.json|' + i]; });
skillSections = orderedSections(toShow);
return skillSections;
})
.catch(function () { return []; });
return skillSectionsPromise;
}
function buildSkillPane() {
var pane = document.createElement('div');
pane.className = 'tp-sec';
pane.dataset.ch29SkillPane = '';
var h = document.createElement('h2');
h.textContent = 'Skill Sheets \u2014 Chapter 29';
pane.appendChild(h);
var intro = document.createElement('p');
intro.className = 'tp-sec-intro';
intro.textContent = 'Chapter 29 — Head and Spine Injuries. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(intro);
SKILL_SHEETS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.dataset.ch29Skill = skill.id;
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
b.setAttribute('data-ch29-skill', '1');
return b;
}
function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch29-skill-pane]')) {
try { sessionStorage.setItem('ch29-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch29-real', '1');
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
if (b.hasAttribute('data-ch29-skill') || b.hasAttribute('data-ch29-bound')) return;
b.setAttribute('data-ch29-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch29-skill-pane]')) {
// The shared script returns early because this section was
// already active; render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch29-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch29-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}
function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch29-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch29-skill') ? 'true' : 'false');
});
bindRealTabs();
}
function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch29-skill-pane]')) {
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
if (!tabsEl.querySelector('[data-ch29-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch29-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch29-skill')) {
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
