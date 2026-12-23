"use strict";

const LETTERS = ["A", "B", "C", "D"];
const THEME_KEY = "nena_theme";
const SUBJECT_KEY = "nena_subject";
const statsKey = (sid) => `nena_stats_v1_${sid}`;

let SUBJECTS = [];
let subjectId = null;
let DATA = { topics: [], questions: [] };
let topicName = {};
let session = null;
let loadSeq = 0;

/* ---------- storage ---------- */
function readKey(k) { try { return localStorage.getItem(k); } catch { return null; } }
function loadStats() {
  try { return JSON.parse(localStorage.getItem(statsKey(subjectId))) || {}; } catch { return {}; }
}
function saveStats(s) { try { localStorage.setItem(statsKey(subjectId), JSON.stringify(s)); } catch {} }
function blankStats() { return { perTopic: {}, totalAnswered: 0, totalCorrect: 0, rounds: 0, bestPct: 0 }; }

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const getJSON = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
function show(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(screenId).classList.add("active");
  window.scrollTo(0, 0);
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- theme ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t === "dark" ? "#15130f" : "#f4efe3");
}
function initTheme() {
  let t = readKey(THEME_KEY);
  if (!t) t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(t);
  $("themeToggle").onclick = () => {
    t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(t); try { localStorage.setItem(THEME_KEY, t); } catch {}
  };
}

/* ---------- subjects ---------- */
function renderSwitcher() {
  const box = $("subjectSwitch");
  box.innerHTML = "";
  SUBJECTS.forEach((s) => {
    const b = document.createElement("button");
    b.className = "subject-btn" + (s.id === subjectId ? " active" : "");
    b.setAttribute("aria-pressed", String(s.id === subjectId));
    b.innerHTML = `<span class="subj-name">${esc(s.name)}</span><span class="subj-level">${esc(s.level)}</span>`;
    b.onclick = () => { if (s.id !== subjectId) selectSubject(s.id); };
    box.appendChild(b);
  });
}
function selectSubject(sid) {
  const subj = SUBJECTS.find((s) => s.id === sid);
  const seq = ++loadSeq;
  $("loadError").classList.add("hidden");
  // Switch id and questions together, so a slow or stale load can never mix two subjects' scores.
  getJSON("data/" + subj.file)
    .then((d) => {
      if (seq !== loadSeq || !$("home").classList.contains("active")) return;
      subjectId = sid; DATA = d; topicName = {};
      d.topics.forEach((t) => { topicName[t.id] = t.name; });
      try { localStorage.setItem(SUBJECT_KEY, sid); } catch {}
      renderSwitcher();
      renderHome();
    })
    .catch(() => { if (seq === loadSeq) showLoadError(); });
}

function showLoadError() { $("loadError").classList.remove("hidden"); }

/* ---------- home ---------- */
function renderHome() {
  const stats = loadStats();
  const counts = {};
  DATA.questions.forEach((q) => { counts[q.topic] = (counts[q.topic] || 0) + 1; });
  $("allCount").textContent = `All ${DATA.questions.length} questions`;

  const grid = $("topicList");
  grid.innerHTML = "";
  DATA.topics.forEach((t) => {
    const n = counts[t.id] || 0;
    if (!n) return;
    const pt = (stats.perTopic && stats.perTopic[t.id]) || { seen: 0, correct: 0 };
    const mastery = pt.seen ? Math.round((pt.correct / pt.seen) * 100) : 0;
    const btn = document.createElement("button");
    btn.className = "card topic";
    btn.innerHTML =
      `<span class="topic-name">${esc(t.name)}</span>` +
      `<span class="topic-meta">${n} question${n === 1 ? "" : "s"}` +
      (pt.seen ? ` · ${mastery}%<span class="mini-bar"><span class="mini-fill" style="width:${mastery}%"></span></span>` : "") +
      `</span>`;
    btn.onclick = () => startQuiz(DATA.questions.filter((q) => q.topic === t.id), t.name);
    grid.appendChild(btn);
  });

  document.querySelectorAll(".quick").forEach((b) => {
    b.onclick = () => {
      if (b.dataset.mode === "quick10") startQuiz(shuffle(DATA.questions).slice(0, 10), "Quick 10");
      else startQuiz(DATA.questions.slice(), "Full set");
    };
  });

  const panel = $("statsPanel");
  if (stats.totalAnswered) {
    panel.classList.remove("hidden");
    const acc = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
    $("statsGrid").innerHTML = stat(stats.rounds || 0, "rounds") + stat(stats.totalAnswered, "answered") + stat(acc + "%", "accuracy");
    $("resetStats").onclick = () => { if (confirm("Reset progress for this subject?")) { saveStats(blankStats()); renderHome(); } };
  } else {
    panel.classList.add("hidden");
  }
}
function stat(num, lbl) { return `<div class="stat"><div class="stat-num">${num}</div><div class="stat-lbl">${lbl}</div></div>`; }

/* ---------- quiz ---------- */
function startQuiz(items, label) {
  if (!items.length) return;
  session = { items: shuffle(items), i: 0, answers: [], label };
  show("quiz");
  renderQuestion();
  $("qText").focus({ preventScroll: true });
}
function renderQuestion() {
  const q = session.items[session.i];
  session.picked = null;
  $("progressBar").style.width = `${(session.i / session.items.length) * 100}%`;
  $("qCounter").textContent = `${session.i + 1} / ${session.items.length}`;
  $("qTopic").textContent = topicName[q.topic] || q.topic;
  $("qDiff").textContent = q.difficulty;
  $("qText").textContent = q.q;
  $("feedback").classList.add("hidden");
  $("nextBtn").classList.add("hidden");

  const order = shuffle(q.options.map((_, idx) => idx));
  const box = $("options");
  box.innerHTML = "";
  order.forEach((origIdx, pos) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.dataset.idx = origIdx;
    const key = document.createElement("span");
    key.className = "key";
    key.textContent = LETTERS[pos];
    const label = document.createElement("span");
    label.textContent = q.options[origIdx];
    btn.append(key, label);
    btn.onclick = () => answer(btn, origIdx === q.answer, q, box);
    box.appendChild(btn);
  });
}
function answer(btn, isCorrect, q, box) {
  if (session.picked !== null) return;
  session.picked = isCorrect;
  session.answers.push({ topic: q.topic, correct: isCorrect });
  [...box.children].forEach((el) => {
    el.disabled = true;
    if (Number(el.dataset.idx) === q.answer) el.classList.add("correct");
  });
  if (!isCorrect) btn.classList.add("wrong");

  const tag = $("feedbackTag");
  tag.textContent = isCorrect ? "Correct" : "Not quite";
  tag.className = "feedback-tag " + (isCorrect ? "ok" : "no");
  $("explanation").textContent = q.explanation;
  $("feedback").classList.remove("hidden");
  const nb = $("nextBtn");
  nb.textContent = session.i + 1 === session.items.length ? "See results" : "Next";
  nb.classList.remove("hidden");
  nb.onclick = next;
  nb.focus({ preventScroll: true });
  nb.scrollIntoView({ block: "nearest" });
}
function next() {
  session.i++;
  if (session.i >= session.items.length) finish();
  else { renderQuestion(); window.scrollTo(0, 0); $("qText").focus({ preventScroll: true }); }
}
function finish() {
  const total = session.answers.length;
  const correct = session.answers.filter((a) => a.correct).length;
  const pct = Math.round((correct / total) * 100);

  const s = Object.assign(blankStats(), loadStats());
  s.totalAnswered += total; s.totalCorrect += correct; s.rounds += 1;
  s.bestPct = Math.max(s.bestPct || 0, pct);
  session.answers.forEach((a) => {
    const pt = s.perTopic[a.topic] || { seen: 0, correct: 0 };
    pt.seen++; if (a.correct) pt.correct++;
    s.perTopic[a.topic] = pt;
  });
  saveStats(s);

  show("results");
  $("scoreRing").style.setProperty("--pct", pct + "%");
  $("scorePct").textContent = pct + "%";
  $("scoreLine").textContent = `You scored ${correct} / ${total}`;
  $("scoreMsg").textContent = pct >= 80 ? "Strong work. Keep it up." : pct >= 50 ? "Good progress. Check your weaker topics below." : "Early days. Revisit these topics and try again.";

  const byTopic = {};
  session.answers.forEach((a) => { const t = byTopic[a.topic] || { n: 0, c: 0 }; t.n++; if (a.correct) t.c++; byTopic[a.topic] = t; });
  $("resultTopics").innerHTML = Object.entries(byTopic).map(([tid, v]) =>
    `<div class="rt-row"><span>${esc(topicName[tid] || tid)}</span><span class="rt-score">${v.c}/${v.n}</span></div>`).join("");

  $("retryBtn").onclick = () => startQuiz(session.items, session.label);
  $("homeBtn").onclick = goHome;

  const subjName = (SUBJECTS.find((s) => s.id === subjectId) || {}).name || "ICT";
  const shareUrl = location.origin + location.pathname;
  const shareText = `I scored ${correct}/${total} (${pct}%) on ${subjName} at Nena, a free O/L and A/L exam revision app. Try it:`;
  const shareBtn = $("shareBtn");
  shareBtn.classList.remove("copied");
  shareBtn.textContent = "Share my score";
  shareBtn.onclick = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Nena", text: shareText, url: shareUrl }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      shareBtn.classList.add("copied");
      shareBtn.textContent = "Copied to clipboard";
      setTimeout(() => { shareBtn.classList.remove("copied"); shareBtn.textContent = "Share my score"; }, 2200);
    } catch { prompt("Copy your score:", `${shareText} ${shareUrl}`); }
  };
}
function goHome() { renderHome(); show("home"); }

/* ---------- boot ---------- */
$("quitBtn").onclick = () => { if (confirm("Exit this round?")) goHome(); };
initTheme();

getJSON("data/subjects.json")
  .then((d) => {
    SUBJECTS = d.subjects;
    const saved = readKey(SUBJECT_KEY);
    selectSubject(SUBJECTS.find((s) => s.id === saved) ? saved : SUBJECTS[0].id);
  })
  .catch(showLoadError);
