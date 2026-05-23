/* Admin app - manages public_tests and results in localStorage
   - Default admin: admin / 12345
   - public_tests key holds array of tests
   - results key holds array of test results
*/
(function () {
  "use strict";

  const ADMIN_LOGIN = "admin";
  const ADMIN_PASS = "12345";

  // Helpers
  function readPublicTests() {
    try {
      return JSON.parse(localStorage.getItem("public_tests") || "[]");
    } catch (e) {
      return [];
    }
  }
  function writePublicTests(tests) {
    localStorage.setItem("public_tests", JSON.stringify(tests));
  }

  function readResults() {
    try {
      return JSON.parse(localStorage.getItem("results") || "[]");
    } catch (e) {
      return [];
    }
  }
  function writeResults(r) {
    localStorage.setItem("results", JSON.stringify(r));
  }

  // Login
  window.doLogin = function () {
    const l = document.getElementById("loginInput").value.trim();
    const p = document.getElementById("passInput").value.trim();
    if (l === ADMIN_LOGIN && p === ADMIN_PASS) {
      localStorage.setItem("admin_logged_in", "true");
      document.getElementById("loginOverlay").style.display = "none";
      document.getElementById("adminLayout").style.display = "flex";
      init();
    } else {
      document.getElementById("loginError").textContent =
        "Login yoki parol noto‘g‘ri";
    }
  };

  window.doLogout = function () {
    localStorage.removeItem("admin_logged_in");
    location.reload();
  };

  // UI
  function el(id) {
    return document.getElementById(id);
  }

  // Render dashboard counts
  function renderDashboard() {
    el("countTests").textContent = readPublicTests().length;
    el("countResults").textContent = readResults().length;
    // simple users count: unique student names in results
    const users = new Set(readResults().map((r) => r.student || "Anon"));
    el("countUsers").textContent = users.size;
  }

  // Render tests
  function renderTests() {
    const list = el("testsList");
    const tests = readPublicTests();
    if (!tests.length) {
      list.innerHTML = '<div class="panel">Hozircha testlar yo‘q</div>';
      return;
    }
    list.innerHTML = tests
      .map((t) => {
        const qCount = (t.questions || []).length;
        return `
        <div class="test-card">
          <div style="display:flex;justify-content:space-between"><strong>${escapeHtml(t.name)}</strong><span>${t.time || 0} min</span></div>
          <div style="margin-top:8px;color:var(--muted, #9aa)">Savollar: ${qCount} — Turi: ${escapeHtml(t.type || "")}</div>
          <div style="margin-top:10px;display:flex;gap:8px"><button class="btn" onclick="editTest(${t.id})">Tahrirlash</button><button class="btn ghost" onclick="deleteTest(${t.id})">O'chirish</button></div>
        </div>`;
      })
      .join("");
  }

  // Simple HTML escape
  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Parse questions raw: lines with Question|A|B|C|D|0
  function parseQuestions(raw) {
    return raw
      .split("\n")
      .map((ln, i) => {
        const parts = ln.split("|").map((p) => p.trim());
        return {
          id: i + 1,
          text: parts[0] || "",
          options: [
            parts[1] || "",
            parts[2] || "",
            parts[3] || "",
            parts[4] || "",
          ],
          correct: Number(parts[5] || 0),
        };
      })
      .filter((q) => q.text);
  }

  // Add test
  // Edit state
  let editingId = null;

  // Helpers to manage question rows in the DOM
  function makeQuestionRow(q) {
    const wrap = document.createElement("div");
    wrap.className = "question-row";
    wrap.innerHTML = `
      <div class="question-main">
        <input class="q-input q-text" placeholder="Savol matni" value="${escapeHtml(q?.text || "")}">
        <div class="opts">
          <div class="opt-row"><input class="opt-input opt0" placeholder="Variant A" value="${escapeHtml(q?.options?.[0] || "")}"></div>
          <div class="opt-row"><input class="opt-input opt1" placeholder="Variant B" value="${escapeHtml(q?.options?.[1] || "")}"></div>
          <div class="opt-row"><input class="opt-input opt2" placeholder="Variant C" value="${escapeHtml(q?.options?.[2] || "")}"></div>
          <div class="opt-row"><input class="opt-input opt3" placeholder="Variant D" value="${escapeHtml(q?.options?.[3] || "")}"></div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
        <label style="font-size:13px;color:var(--muted)">To'g'ri</label>
        <select class="q-correct" style="padding:6px;border-radius:6px;background:transparent;color:inherit;border:1px solid rgba(255,255,255,0.04)">
          <option value="0">A</option>
          <option value="1">B</option>
          <option value="2">C</option>
          <option value="3">D</option>
        </select>
        <button class="remove-q">O'chirish</button>
      </div>
    `;
    // set correct
    const sel = wrap.querySelector(".q-correct");
    sel.value = String(q?.correct ?? 0);
    // remove handler
    wrap
      .querySelector(".remove-q")
      .addEventListener("click", () => wrap.remove());
    return wrap;
  }

  function addQuestionRow(q) {
    const container = el("questionsContainer");
    container.appendChild(makeQuestionRow(q));
  }

  function collectQuestionsFromDOM() {
    const container = el("questionsContainer");
    const rows = Array.from(container.children);
    return rows
      .map((r, i) => {
        const text = r.querySelector(".q-text").value.trim();
        const opts = [
          r.querySelector(".opt0").value.trim(),
          r.querySelector(".opt1").value.trim(),
          r.querySelector(".opt2").value.trim(),
          r.querySelector(".opt3").value.trim(),
        ];
        const correct = Number(r.querySelector(".q-correct").value);
        return { id: i + 1, text, options: opts, correct };
      })
      .filter((q) => q.text);
  }

  function clearAddPanel() {
    el("tName").value = "";
    el("tTime").value = "120";
    el("tType").value = "";
    el("questionsContainer").innerHTML = "";
    editingId = null;
  }

  function saveTestHandler() {
    const name = el("tName").value.trim();
    const time = Number(el("tTime").value) || 120;
    const type = el("tType").value.trim();
    if (!name) {
      alert("Test nomi kiriting");
      return;
    }
    const questions = collectQuestionsFromDOM();
    if (!questions.length) {
      if (!confirm("Savolsiz test saqlansinmi?")) return;
    }

    const tests = readPublicTests();
    if (editingId === null) {
      const newTest = { id: Date.now(), name, time, type, questions };
      tests.push(newTest);
      localStorage.setItem("active_test_id", String(newTest.id));
    } else {
      const idx = tests.findIndex((t) => t.id === editingId);
      if (idx === -1) return alert("Tahrir xatosi");
      tests[idx] = Object.assign({}, tests[idx], {
        name,
        time,
        type,
        questions,
      });
      // keep active_test_id if same
    }
    writePublicTests(tests);
    el("addPanel").style.display = "none";
    clearAddPanel();
    renderTests();
    renderDashboard();
    alert("Saqlandi");
  }

  // Delete
  window.deleteTest = function (id) {
    if (!confirm("Testni o'chirishni tasdiqlaysizmi?")) return;
    const tests = readPublicTests().filter((t) => t.id !== id);
    writePublicTests(tests);
    renderTests();
    renderDashboard();
  };

  // Edit placeholder (not fully implemented UI for edit here)
  window.editTest = function (id) {
    const tests = readPublicTests();
    const t = tests.find((x) => x.id === id);
    if (!t) return alert("Topilmadi");
    editingId = t.id;
    el("tName").value = t.name;
    el("tTime").value = t.time || 120;
    el("tType").value = t.type || "";
    // populate questions container
    el("questionsContainer").innerHTML = "";
    (t.questions || []).forEach((q) => addQuestionRow(q));
    el("addPanel").style.display = "block";
  };

  // Render results
  function renderResults() {
    const list = el("resultsList");
    const res = readResults();
    if (!res.length) {
      list.innerHTML = '<div class="panel">Natija topilmadi</div>';
      return;
    }
    list.innerHTML = res
      .slice()
      .reverse()
      .map((r) => {
        return `<div class="result-item"><strong>${escapeHtml(r.student || "Anon")}</strong> — ${escapeHtml(r.test || "")} — Ball: ${r.score} — To'g'ri: ${r.correct} — <span style="color:var(--muted)">${r.date}</span></div>`;
      })
      .join("");
  }

  // Event wiring
  function bind() {
    document.querySelectorAll(".nav-btn").forEach((b) =>
      b.addEventListener("click", (e) => {
        document
          .querySelectorAll(".nav-btn")
          .forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        document
          .querySelectorAll(".page")
          .forEach((p) => p.classList.remove("active"));
        const page = b.dataset.page;
        document.getElementById(page).classList.add("active");
        el("pageTitle").textContent =
          page.charAt(0).toUpperCase() + page.slice(1);
        if (page === "tests") renderTests();
        if (page === "dashboard") renderDashboard();
        if (page === "results") renderResults();
      }),
    );

    el("openAdd").addEventListener("click", () => {
      editingId = null;
      el("addPanel").style.display = "block";
      el("questionsContainer").innerHTML = "";
      // add one empty question by default
      addQuestionRow();
    });
    el("cancelAdd").addEventListener("click", () => {
      el("addPanel").style.display = "none";
      clearAddPanel();
    });
    el("saveTest").addEventListener("click", saveTestHandler);
    el("addQuestion").addEventListener("click", () => addQuestionRow());
  }

  // Initialization
  function init() {
    renderDashboard();
    renderTests();
    renderResults();
    bind();
    // bind sidebar toggle for small screens
    const menu = document.getElementById("menuToggle");
    const sidebarEl = document.getElementById("sidebar");
    if (menu && sidebarEl) {
      menu.addEventListener("click", () => {
        sidebarEl.classList.toggle("open");
      });
      // close when clicking outside on small screens
      document.addEventListener("click", (e) => {
        if (window.innerWidth <= 800 && sidebarEl.classList.contains("open")) {
          if (!sidebarEl.contains(e.target) && e.target !== menu) {
            sidebarEl.classList.remove("open");
          }
        }
      });
    }
  }

  // Auto-login if saved
  document.addEventListener("DOMContentLoaded", () => {
    if (localStorage.getItem("admin_logged_in") === "true") {
      document.getElementById("loginOverlay").style.display = "none";
      document.getElementById("adminLayout").style.display = "flex";
      init();
    }
  });
})();
