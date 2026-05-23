/* Home page script: list public_tests and start test */
(function () {
  "use strict";
  function readPublic() {
    try {
      return JSON.parse(localStorage.getItem("public_tests") || "[]");
    } catch (e) {
      return [];
    }
  }

  function escape(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function render() {
    const grid = document.getElementById("testsGrid");
    const tests = readPublic();
    if (!tests.length) {
      grid.innerHTML = '<div class="card">Hozircha testlar mavjud emas</div>';
      return;
    }
    grid.innerHTML = tests
      .map((t) => {
        return `
        <div class="card">
          <h3>${escape(t.name)}</h3>
          <div class="meta">Savollar: ${(t.questions || []).length} — Vaqt: ${t.time || 0} min — Turi: ${escape(t.type || "")}</div>
          <div style="margin-top:10px"><button class="btn" data-id="${t.id}">Testni boshlash</button></div>
        </div>`;
      })
      .join("");

    grid.querySelectorAll("button[data-id]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.id;
        localStorage.setItem("active_test_id", String(id));
        window.location.href = "test.html";
      }),
    );
  }

  document.addEventListener("DOMContentLoaded", render);
})();
