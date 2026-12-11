(function () {
  function openFallbackModal(title, html, onMount) {
    if (typeof window.DWA_OPEN_PAGE === "function") {
      return window.DWA_OPEN_PAGE({ title: title, html: html, onMount: onMount });
    }

    var box = document.getElementById("dwaDirectModal");
    if (!box) {
      box = document.createElement("div");
      box.id = "dwaDirectModal";
      box.setAttribute(
        "style",
        "position:fixed;inset:0;z-index:2147483647;background:rgba(4,6,12,0.92);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;"
      );
      box.innerHTML =
        '<div style="width:100%;max-width:580px;background:#111626;color:#f3f6ff;border:1px solid rgba(140,94,255,0.7);border-radius:14px;padding:22px;position:relative;max-height:88vh;overflow:auto;">' +
          '<button id="dwaDirectClose" type="button" style="position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#222944;color:#fff;font-size:16px;cursor:pointer;">X</button>' +
          '<h3 id="dwaDirectTitle" style="margin:0 40px 14px 0;color:#c5a8ff;font-size:19px;"></h3>' +
          '<div id="dwaDirectBody" style="font-size:14px;line-height:1.55;"></div>' +
        "</div>";
      document.body.appendChild(box);
      var closeFn = function () { box.style.display = "none"; };
      box.querySelector("#dwaDirectClose").addEventListener("click", closeFn);
      box.addEventListener("click", function (ev) { if (ev.target === box) closeFn(); });
    }

    box.querySelector("#dwaDirectTitle").textContent = title;
    box.querySelector("#dwaDirectBody").innerHTML = html;
    box.style.display = "flex";
    if (typeof onMount === "function") {
      setTimeout(function () { onMount(box); }, 0);
    }
    return box;
  }

  function executeRoute(key) {
    if (key === "register") {
      openFallbackModal(
        "REGISTER / LOGIN",
        '<p style="margin:0 0 10px;color:#cbd5f5;">Вход / Регистрация (Gmail + 2 пароли):</p>' +
          '<input id="attEmail" type="email" placeholder="Gmail / Email" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input id="attPass1" type="password" placeholder="Парола 1" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input id="attPass2" type="password" placeholder="Парола 2" style="width:100%;padding:10px;margin-bottom:12px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<button id="attRegBtn" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Потвърди</button>' +
          '<div id="attRegOut" style="margin-top:10px;color:#8ef5b5;"></div>',
        function () {
          var b = document.getElementById("attRegBtn");
          if (b) b.onclick = function () {
            var em = (document.getElementById("attEmail")?.value || "").trim();
            document.getElementById("attRegOut").textContent = em ? "Профил: " + em : "Въведи имейл/пароли.";
          };
        }
      );
    } else if (key === "forum") {
      openFallbackModal("FORUM (FULL)", "<p style='margin:0;color:#cbd5f5;'>Форум секция — отворена.</p>");
    } else if (key === "freeCard") {
      openFallbackModal("FREE + CARD GEN", "<p style='margin:0;color:#cbd5f5;'>FREE + CARD GEN секция — отворена.</p>");
    } else if (key === "telegram") {
      openFallbackModal("TELEGRAM GRUPA", "<p style='margin:0;color:#cbd5f5;'>Telegram група — отворена.</p>");
    } else if (key === "starsBot") {
      openFallbackModal("STARS BOT", "<p style='margin:0;color:#cbd5f5;'>Stars Bot — отворен.</p>");
    } else if (key === "admin") {
      openFallbackModal(
        "ADMIN — КАЧВАНЕ НА СНИМКА",
        '<p style="margin:0 0 10px;color:#cbd5f5;">Избери снимка от устройството:</p>' +
          '<input id="attAdminFile" type="file" accept="image/*" style="display:block;margin-bottom:12px;color:#fff;">' +
          '<div id="attAdminPrev"></div>',
        function () {
          var inp = document.getElementById("attAdminFile");
          if (inp) inp.onchange = function () {
            var f = inp.files && inp.files[0];
            if (!f) return;
            var url = URL.createObjectURL(f);
            document.getElementById("attAdminPrev").innerHTML =
              '<img src="' + url + '" style="max-width:100%;max-height:260px;border-radius:10px;border:1px solid #384366;">' +
              '<div style="margin-top:8px;color:#8ef5b5;">Файл: ' + f.name + "</div>";
          };
        }
      );
    } else if (key === "lang") {
      openFallbackModal(
        "ЕЗИК / LANGUAGE",
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="attLangBtn" data-l="bg" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">BG (Български)</button>' +
          '<button type="button" class="attLangBtn" data-l="en" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">EN (English)</button>' +
          '<button type="button" class="attLangBtn" data-l="ru" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">RU (Русский)</button>' +
        "</div>",
        function (box) {
          box.querySelectorAll(".attLangBtn").forEach(function (btn) {
            btn.onclick = function () {
              document.documentElement.lang = this.getAttribute("data-l") || "bg";
              box.style.display = "none";
            };
          });
        }
      );
    } else if (key === "marauder") {
      openFallbackModal("MARAUDER-AI", "<p style='margin:0;color:#cbd5f5;'>7 MARAUDER-DARK AGENTS — отворено.</p>");
    } else if (key === "cyber") {
      openFallbackModal("CYBER SECURITY", "<p style='margin:0;color:#cbd5f5;'>SCRIPTS & DEFENSE — отворено.</p>");
    } else if (key === "marketplace") {
      openFallbackModal("MARKETPLACE", "<p style='margin:0;color:#cbd5f5;'>PROJECTS • MEDIA • FILES — отворено.</p>");
    } else if (key === "ssu") {
      openFallbackModal("SSU", "<p style='margin:0;color:#cbd5f5;'>SSU модул — отворен.</p>");
    }
  }

  function detectKeyFromElement(el) {
    if (!el || !(el instanceof Element)) return null;
    var id = (el.id || "").toLowerCase();
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();

    if (id.indexOf("admin") !== -1 || txt.indexOf("ADMIN") !== -1) return "admin";
    if (id.indexOf("auth") !== -1 || txt.indexOf("REGISTER") !== -1 || txt.indexOf("LOGIN") !== -1) return "register";
    if (id.indexOf("forum") !== -1 || txt.indexOf("FORUM") !== -1) return "forum";
    if (id.indexOf("free") !== -1 || id.indexOf("card") !== -1 || txt.indexOf("FREE + CARD") !== -1) return "freeCard";
    if (id.indexOf("telegram") !== -1 || txt.indexOf("TELEGRAM") !== -1) return "telegram";
    if (id.indexOf("stars") !== -1 || txt.indexOf("STARS BOT") !== -1) return "starsBot";
    if (id.indexOf("lang") !== -1 || txt.indexOf("БЪЛГАРСКИ") !== -1 || txt.indexOf("ENGLISH") !== -1 || txt.indexOf("РУССКИЙ") !== -1) return "lang";
    if (id.indexOf("marauder") !== -1 || txt.indexOf("MARAUDER-AI") !== -1) return "marauder";
    if (id.indexOf("cyber") !== -1 || txt.indexOf("CYBER SECURITY") !== -1) return "cyber";
    if (id.indexOf("market") !== -1 || txt.indexOf("MARKETPLACE") !== -1) return "marketplace";
    if (id.indexOf("ssu") !== -1 || txt === "SSU" || txt.indexOf("SSU ") === 0) return "ssu";
    return null;
  }

  function attachAllButtons() {
    var nodes = document.querySelectorAll("button, a, select, [role='button'], .card, .nav-btn, [class*='card' i]");
    nodes.forEach(function (el) {
      if (el.closest("#dwaDirectModal, #dwaRenderCloneModal, #dwaTorBox")) return;
      var key = detectKeyFromElement(el);
      if (!key) return;
      if (el.dataset.dwaAttached === "1") return;
      el.dataset.dwaAttached = "1";
      el.style.cursor = "pointer";
      el.style.touchAction = "manipulation";
      el.addEventListener(
        "click",
        function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          executeRoute(key);
        },
        true
      );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachAllButtons, { once: true });
  } else {
    attachAllButtons();
  }
  setTimeout(attachAllButtons, 600);
})();
