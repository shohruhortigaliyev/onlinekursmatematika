// ===== CONFIG =====
const DEFAULT_ADMIN = { login: "admin", pass: "admin123" };
const DEFAULT_USER = { code: "00-913", pass: "123456" };

// ===== TAB SWITCH =====
function switchTab(name) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((c) => c.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  document.getElementById("content-" + name).classList.add("active");
  clearErrors();
}

// ===== TOGGLE PASSWORD =====
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btn.innerHTML = isHidden
    ? `<svg width="15" height="15" fill="none" stroke="#1a56db" stroke-width="2" viewBox="0 0 24 24">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
       </svg>`
    : `<svg width="15" height="15" fill="none" stroke="#888" stroke-width="2" viewBox="0 0 24 24">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
       </svg>`;
}

// ===== CLEAR ERRORS =====
function clearErrors() {
  document.getElementById("userError").textContent = "";
  document.getElementById("adminError").textContent = "";
}

// ===== SHOW ERROR =====
function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = "⚠ " + msg;
  const card = document.querySelector(".login-card");
  card.classList.remove("shake");
  card.offsetHeight;
  card.classList.add("shake");
  setTimeout(() => card.classList.remove("shake"), 400);
}

// ===== CONFIG =====
// const DEFAULT_ADMIN = { login: "admin", pass: "admin123" };
// const DEFAULT_USER = { code: "00-913", pass: "123456" };

// ===== TAB SWITCH =====
function switchTab(name) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((c) => c.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  document.getElementById("content-" + name).classList.add("active");
  clearErrors();
}

// ===== TOGGLE PASSWORD =====
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btn.innerHTML = isHidden
    ? `<svg width="15" height="15" fill="none" stroke="#1a56db" stroke-width="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
    : `<svg width="15" height="15" fill="none" stroke="#888" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

// ===== CLEAR ERRORS =====
function clearErrors() {
  document.getElementById("userError").textContent = "";
  document.getElementById("adminError").textContent = "";
}

// ===== SHOW ERROR =====
function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = "⚠ " + msg;
  const card = document.querySelector(".login-card");
  card.classList.remove("shake");
  card.offsetHeight;
  card.classList.add("shake");
  setTimeout(() => card.classList.remove("shake"), 400);
}

// ===== SHOW SUCCESS =====
function showSuccess(id, msg) {
  const el = document.getElementById(id);
  el.style.color = "#2e7d32";
  el.textContent = msg;
}

// ===== USER LOGIN =====
async function loginUser() {
  const code = document.getElementById("userCode").value.trim();
  const pass = document.getElementById("userPass").value.trim();

  if (!code) return showError("userError", "Foydalanuvchi kodini kiriting!");
  if (!pass) return showError("userError", "Parolni kiriting!");

  // Try server login first
  try {
    const resp = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, pass }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok) {
        localStorage.setItem("session_id", data.sessionId);
        localStorage.setItem("current_user", JSON.stringify(data.user));
        showSuccess("userError", "✅ Muvaffaqiyatli kirildi!");
        setTimeout(() => (location.href = "html/bosh-sahifa.html"), 600);
        return;
      }
    }
  } catch (e) {
    // network error — fallback to localStorage
  }

  // Fallback: Check registered users in localStorage
  const users = JSON.parse(localStorage.getItem("registered_users") || "[]");
  const found = users.find((u) => u.code === code && u.pass === pass);
  const isDemo = code === DEFAULT_USER.code && pass === DEFAULT_USER.pass;
  if (found || isDemo) {
    localStorage.setItem(
      "current_user",
      JSON.stringify(found || { code, name: "Foydalanuvchi" }),
    );
    showSuccess("userError", "✅ Muvaffaqiyatli kirildi!");
    setTimeout(() => (location.href = "../html/bosh-sahifa.html"), 600);
  } else {
    showError("userError", "Kod yoki parol noto'g'ri!");
  }
}

// ===== ADMIN LOGIN =====
async function loginAdmin() {
  const login = document.getElementById("adminLogin").value.trim();
  const pass = document.getElementById("adminPass").value.trim();

  if (!login) return showError("adminError", "Loginni kiriting!");
  if (!pass) return showError("adminError", "Parolni kiriting!");

  // Try server admin login
  try {
    const resp = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pass }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok) {
        localStorage.setItem("admin_key", data.admin_key || pass);
        showSuccess("adminError", "✅ Admin paneliga kirildi!");
        setTimeout(() => (location.href = "html/admin.html"), 600);
        return;
      }
    }
  } catch (e) {
    // fallback to local admin creds
  }

  const creds =
    JSON.parse(localStorage.getItem("adminCreds") || "null") || DEFAULT_ADMIN;
  if (login === creds.login && pass === creds.pass) {
    showSuccess("adminError", "✅ Admin paneliga kirildi!");
    setTimeout(() => (location.href = "admin.html"), 600);
  } else {
    showError("adminError", "Login yoki parol noto'g'ri!");
  }
}

// ===== ENTER KEY =====
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const userActive = document
    .getElementById("content-user")
    .classList.contains("active");
  const adminActive = document
    .getElementById("content-admin")
    .classList.contains("active");
  if (userActive) loginUser();
  if (adminActive) loginAdmin();
});

// ===== AUTO FOCUS =====
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("userCode").focus();
});
