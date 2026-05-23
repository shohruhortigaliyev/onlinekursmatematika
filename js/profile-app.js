// ===== TAB SWITCHING =====
function switchTab(name) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));

  document
    .querySelectorAll(".tab-page")
    .forEach((pg) => pg.classList.remove("active"));

  document.getElementById("tab-" + name).classList.add("active");
  document.getElementById("page-" + name).classList.add("active");
}

// ===== PASSWORD SAVE =====
function savePassword() {
  const old = document.getElementById("oldPass").value.trim();
  const nw = document.getElementById("newPass").value.trim();
  const confirm = document.getElementById("confirmPass").value.trim();
  const msg = document.getElementById("passMsg");

  if (!old || !nw || !confirm) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Barcha maydonlarni to'ldiring!";
    return;
  }

  if (nw !== confirm) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Yangi parollar mos kelmadi!";
    return;
  }

  if (nw.length < 6) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Parol kamida 6 ta belgidan iborat bo'lsin!";
    return;
  }

  msg.className = "form-msg success";
  msg.textContent = "✅ Parol muvaffaqiyatli o'zgartirildi!";

  document.getElementById("oldPass").value = "";
  document.getElementById("newPass").value = "";
  document.getElementById("confirmPass").value = "";

  setTimeout(() => {
    msg.textContent = "";
  }, 3000);
}

// ===== LOAD RESULTS =====
function loadResults() {
  const saved = localStorage.getItem("testResults");
  const results = saved ? JSON.parse(saved) : [];

  const empty = document.getElementById("emptyState");
  const list = document.getElementById("resultsList");

  if (results.length === 0) {
    empty.style.display = "block";
    list.style.display = "none";
    return;
  }

  empty.style.display = "none";
  list.style.display = "block";

  list.innerHTML = results
    .map(
      (r) => `
    <div class="result-card">
      <div>
        <div class="rc-title">${r.testName}</div>
        <div class="rc-date">
          ${r.date} &nbsp;·&nbsp; ${r.correct}/${r.total} to'g'ri
        </div>
      </div>
      <div class="result-score">${r.percent}%</div>
    </div>
  `,
    )
    .join("");
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  loadResults();
});
