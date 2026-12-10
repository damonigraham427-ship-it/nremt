// ch32-skills.js — Chapter 32 Skill Sheets, Chapter 32 ONLY (ch=32, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch11-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the six transcribed Chapter 32 skill drills and skill evaluation
// sheets (AAOS 12e, Orthopaedic Injuries). There is NO MCQ: transcription only.
// Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point
// values, totals, time limits, or critical criteria.
// This file never writes to the 'nremt1-ch32' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 32) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;
// ---- Transcribed Chapter 32 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 32 — Orthopaedic Injuries.) Each skill has a Skill Drill
// and a Skill Evaluation Sheet. Where the evaluation steps differ from the
// drill, both are shown. Where they are the same, the drill steps are shown
// once and the evaluation sheet is noted as grading each step Pass/Fail.
// Each evaluation sheet also carries a Task line and First Test / Retest
// Pass-Fail columns with Evaluator/Candidate Comments lines.
var SKILL_SHEETS = [
{ id: '32-1', title: 'Caring for Musculoskeletal Injuries', task: 'Care for musculoskeletal injuries.', drill: [
"Cover open wounds with dry, sterile dressings, and apply pressure to control bleeding. Assess distal pulse and motor and sensory function. If bleeding cannot be controlled, quickly apply a tourniquet.",
"Apply a splint, and elevate the extremity about 6 in. (15 cm) (slightly above the level of the heart). Assess distal pulse and motor and sensory function.",
"Apply cold packs if there is swelling, but do not place them directly on the skin.",
"Position the patient for transport, and secure the injured area."
], evalSteps: [
"Cover open wounds with a dry, sterile dressing, and apply pressure to control bleeding. Assess distal pulse and motor and sensory function. If bleeding cannot be controlled, quickly apply a tourniquet.",
"Apply a splint, and elevate the extremity about 6 inches (15 cm) (slightly above the level of the heart). Assess distal pulse and motor and sensory function.",
"Apply cold packs if there is swelling, but do not place them directly on the skin.",
"Position the patient for transport and secure the injured area."
] },
{ id: '32-2', title: 'Applying a Rigid Splint', task: 'Apply a rigid splint.', drill: [
"Provide gentle support and in-line traction for the limb. Assess distal pulse and motor and sensory function.",
"Place the splint alongside or under the limb. Pad between the limb and the splint as needed to ensure even pressure and contact.",
"Secure the splint to the limb with bindings.",
"Assess and record distal neurovascular function."
] },
{ id: '32-3', title: 'Applying a Vacuum Splint', task: 'Apply a vacuum splint.', drill: [
"Assess distal pulse and motor and sensory function. Your partner stabilizes and supports the injury.",
"Place the splint, and wrap it around the limb.",
"Draw the air out of the splint through the suction valve, and then seal the valve. Assess distal pulse and motor and sensory function."
] },
{ id: '32-4', title: 'Splinting the Hand and Wrist', task: 'Splint the hand and wrist.', drill: [
"Support the injured limb and move the hand into the position of function. Place a soft roller bandage in the palm.",
"Apply a padded board splint on the palmar side with fingers exposed.",
"Secure the splint with a roller bandage."
], evalSteps: [
"Assess distal function. Support the injured limb and move the hand into the position of function. Place a soft roller bandage in the palm.",
"Apply a padded board splint on the palmar side with fingers exposed.",
"Secure the splint with a roller bandage. Reassess distal function."
] },
{ id: '32-5', title: 'Applying a Hare Traction Splint', task: 'Apply a Hare traction splint.', drill: [
"Expose the injured limb and check pulse, motor, and sensory function. Place the splint beside the uninjured limb, adjust the splint to proper length, and prepare the straps.",
"Support the injured limb as your partner fastens the ankle hitch about the foot and ankle.",
"Continue to support the limb as your partner applies gentle in-line traction to the ankle hitch and foot.",
"Slide the splint into position under the injured limb.",
"Pad the groin and fasten the ischial strap.",
"Connect the loops of the ankle hitch to the end of the splint as your partner continues to maintain traction. Carefully tighten the ratchet to the point that the splint holds adequate traction.",
"Secure and check support straps. Assess pulse and motor and sensory functions.",
"Secure the patient and splint to the backboard in a way that will prevent movement of the splint during patient movement and transport."
] },
{ id: '32-6', title: 'Applying a Sager Traction Splint', task: 'Apply a Sager traction splint.', drill: [
"After exposing the injured area, assess distal motor, sensory, and circulatory function. Position the splint against the medial aspect of the injured leg, with the perineal cushion resting against the ischial tuberosity. Adjust the thigh strap so that it lies anteriorly when secured.",
"Secure the thigh strap.",
"Apply the padded ankle harness just above the ankle. Attach the harness to the crossbar.",
"Extend the splint's inner shaft to apply traction of about 10% of body weight, up to a maximum of 15 pounds (7 kg).",
"Secure the splint with elasticized cravat bandages, and with a figure-eight configuration, use the pedal pinion strap to secure the feet together.",
"Secure the patient to a backboard. Reassess distal motor, sensory, and circulatory function."
], evalSteps: [
"After exposing the injured area, assess distal motor, sensory, and circulatory function. Position the splint against the medial aspect of the injured leg, with the perineal cushion resting against the ischial tuberosity. Adjust the thigh strap so that it lies anteriorly when secured.",
"Secure the thigh strap.",
"Apply the padded ankle harness just above the ankle. Attach the harness to the crossbar.",
"Extend the splint’s inner shaft to apply traction of about 10% of body weight, up to a maximum of 15 pounds (7 kg).",
"Secure the splint with elasticized cravat bandages.",
"Secure the patient to a backboard. With a figure of eight configuration, use the pedal pinion strap to secure the feet together. Reassess distal motor, sensory, and circulatory function."
] }
];
// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch32-skill-return'); } catch (e) { pendingReturn = null; }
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
try { st = JSON.parse(localStorage.getItem('nremt1-ch32')) || {}; } catch (e) { st = {}; }
return st.entries || {};
}
function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch32-cases.json')
.then(function (r) { return r.json(); })
.then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = qs.filter(function (q, i) { return !entries['nremt-ch32-cases.json|' + i]; });
skillSections = orderedSections(toShow);
return skillSections;
})
.catch(function () { return []; });
return skillSectionsPromise;
}
function buildSkillPane() {
var pane = document.createElement('div');
pane.className = 'tp-sec';
pane.dataset.ch32SkillPane = '';
var h = document.createElement('h2');
h.textContent = 'Skill Sheets \u2014 Chapter 32';
pane.appendChild(h);
var intro = document.createElement('p');
intro.className = 'tp-sec-intro';
intro.textContent = 'Chapter 32 \u2014 Orthopaedic Injuries. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(intro);
SKILL_SHEETS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.dataset.ch32Skill = skill.id;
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
b.setAttribute('data-ch32-skill', '1');
return b;
}
function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch32-skill-pane]')) {
try { sessionStorage.setItem('ch32-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch32-real', '1');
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
if (b.hasAttribute('data-ch32-skill') || b.hasAttribute('data-ch32-bound')) return;
b.setAttribute('data-ch32-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch32-skill-pane]')) {
// The shared script returns early because this section was
// already active; render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch32-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch32-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}
function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch32-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch32-skill') ? 'true' : 'false');
});
bindRealTabs();
}
function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch32-skill-pane]')) {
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
if (!tabsEl.querySelector('[data-ch32-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch32-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch32-skill')) {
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
