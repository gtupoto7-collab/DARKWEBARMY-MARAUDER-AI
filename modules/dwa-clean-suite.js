(function () {
  function getModal() {
    var box = document.getElementById("dwaCleanModal");
    if (box) return box;

    box = document.createElement("div");
    box.id = "dwaCleanModal";
    box.setAttribute(
      "style",
      "position:fixed;inset:0;z-index:2147483647;background:rgba(4,6,12,0.92);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;"
    );
    box.innerHTML =
      '<div style="width:100%;max-width:600px;background:#111626;color:#f3f6ff;border:1px solid rgba(140,94,255,0.75);border-radius:14px;padding:22px;position:relative;max-height:88vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,0.75);">' +
        '<button id="dwaCleanClose" type="button" style="position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#222944;color:#fff;font-size:16px;cursor:pointer;">X</button>' +
        '<h3 id="dwaCleanTitle" style="margin:0 40px 14px 0;color:#c5a8ff;font-size:19px;"></h3>' +
        '<div id="dwaCleanBody" style="font-size:14px;line-height:1.55;"></div>' +
      "</div>";
    document.body.appendChild(box);

    var closeFn = function () { box.style.display = "none"; };
    box.querySelector("#dwaCleanClose").addEventListener("click", closeFn);
    box.addEventListener("click", function (ev) { if (ev.target === box) closeFn(); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && box.style.display !== "none") closeFn();
    });
    return box;
  }

  function openWindow(title, html, onMount) {
    var box = getModal();
    box.querySelector("#dwaCleanTitle").textContent = title;
    box.querySelector("#dwaCleanBody").innerHTML = html;
    box.style.display = "flex";
    if (typeof onMount === "function") {
      setTimeout(function () { onMount(box); }, 0);
    }
  }

  function openSection(key) {
    if (key === "ADMIN") {
      openWindow(
        "ADMIN — КАЧВАНЕ НА СНИМКА",
        '<p style="margin:0 0 10px;color:#cbd5f5;">Избери снимка от устройството и я запиши на локалния диск на сървъра:</p>' +
          '<input id="dwaCleanFile" type="file" accept="image/*" style="display:block;margin-bottom:10px;color:#fff;">' +
          '<button id="dwaCleanSave" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;margin-bottom:12px;">Запази на сървъра</button>' +
          '<div id="dwaCleanPrev"></div>' +
          '<div id="dwaCleanStatus" style="margin-top:8px;color:#8ef5b5;"></div>',
        function () {
          var inp = document.getElementById("dwaCleanFile");
          var btn = document.getElementById("dwaCleanSave");
          var prev = document.getElementById("dwaCleanPrev");
          var st = document.getElementById("dwaCleanStatus");
          var fileObj = null;
          var dataUrl = "";

          if (inp) {
            inp.onchange = function () {
              var f = inp.files && inp.files[0];
              if (!f) return;
              fileObj = f;
              var rd = new FileReader();
              rd.onload = function (ev) {
                dataUrl = ev.target.result || "";
                if (prev) prev.innerHTML = '<img src="' + dataUrl + '" style="max-width:100%;max-height:240px;border-radius:10px;border:1px solid #384366;">';
              };
              rd.readAsDataURL(f);
              if (st) st.textContent = "Избран файл: " + f.name;
            };
          }

          if (btn) {
            btn.onclick = function () {
              if (!fileObj || !dataUrl) {
                if (st) st.textContent = "Първо избери снимка.";
                return;
              }
              if (st) st.textContent = "Записване на диска...";
              fetch("/api/admin/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ filename: fileObj.name, dataUrl: dataUrl })
              })
                .then(function (r) { return r.json(); })
                .then(function (d) {
                  if (st) st.textContent = d && d.ok ? "Записано: " + d.url : "Грешка: " + (d && d.error || "неуспешно");
                })
                .catch(function (err) {
                  if (st) st.textContent = "Мрежова грешка: " + err.message;
                });
            };
          }
        }
      );
      return;
    }

    if (key === "REGISTER / LOGIN") {
      openWindow(
        "REGISTER / LOGIN",
        '<p style="margin:0 0 10px;color:#cbd5f5;">Вход / Регистрация с Gmail и 2 пароли:</p>' +
          '<input id="dwaCleanEmail" type="email" placeholder="Gmail / Email" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input id="dwaCleanP1" type="password" placeholder="Парола 1" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input id="dwaCleanP2" type="password" placeholder="Парола 2" style="width:100%;padding:10px;margin-bottom:12px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<button id="dwaCleanAuthBtn" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Потвърди</button>' +
          '<div id="dwaCleanAuthRes" style="margin-top:10px;color:#8ef5b5;"></div>',
        function () {
          var b = document.getElementById("dwaCleanAuthBtn");
          if (b) b.onclick = function () {
            var em = (document.getElementById("dwaCleanEmail")?.value || "").trim();
            document.getElementById("dwaCleanAuthRes").textContent = em ? "Готово за профил: " + em : "Въведи Gmail/email.";
          };
        }
      );
      return;
    }

    if (key === "LANG") {
      openWindow(
        "ЕЗИК / LANGUAGE",
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="dwaCleanLangBtn" data-l="bg" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">BG (Български)</button>' +
          '<button type="button" class="dwaCleanLangBtn" data-l="en" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">EN (English)</button>' +
          '<button type="button" class="dwaCleanLangBtn" data-l="ru" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">RU (Русский)</button>' +
        "</div>",
        function (box) {
          box.querySelectorAll(".dwaCleanLangBtn").forEach(function (btn) {
            btn.onclick = function () {
              var l = this.getAttribute("data-l") || "bg";
              document.documentElement.lang = l;
              try { localStorage.setItem("dwa_lang", l.toUpperCase()); } catch (_) {}
              box.style.display = "none";
            };
          });
        }
      );
      return;
    }

    if (key === "SSU") {
      openWindow(
        "SSU — SYSTEM & SECURITY UNIT",
        '<p style="margin:0 0 10px;color:#cbd5f5;">SSU модул за системна и защитна проверка:</p>' +
          '<button id="dwaCleanSsuRun" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Провери SSU</button>' +
          '<div id="dwaCleanSsuOut" style="margin-top:10px;color:#8ef5b5;"></div>',
        function () {
          var b = document.getElementById("dwaCleanSsuRun");
          if (b) b.onclick = function () {
            document.getElementById("dwaCleanSsuOut").textContent = "SSU модулът е активен и готов.";
          };
        }
      );
      return;
    }

    openWindow(key, "<p style='margin:0;color:#cbd5f5;'>Секция " + key + " е отворена.</p>");
  }

  function detectSection(el) {
    if (!el || !(el instanceof Element)) return null;
    var id = (el.id || "").toLowerCase();
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (id.indexOf("admin") !== -1 || txt.indexOf("ADMIN") !== -1) return "ADMIN";
    if (id.indexOf("auth") !== -1 || txt.indexOf("REGISTER") !== -1 || txt.indexOf("LOGIN") !== -1) return "REGISTER / LOGIN";
    if (id.indexOf("forum") !== -1 || txt.indexOf("FORUM") !== -1) return "FORUM (FULL)";
    if (id.indexOf("free") !== -1 || id.indexOf("card") !== -1 || txt.indexOf("FREE + CARD") !== -1) return "FREE + CARD GEN";
    if (id.indexOf("telegram") !== -1 || txt.indexOf("TELEGRAM") !== -1) return "TELEGRAM GRUPA";
    if (id.indexOf("stars") !== -1 || txt.indexOf("STARS BOT") !== -1) return "STARS BOT";
    if (id.indexOf("lang") !== -1 || txt.indexOf("БЪЛГАРСКИ") !== -1 || txt.indexOf("ENGLISH") !== -1 || txt.indexOf("РУССКИЙ") !== -1) return "LANG";
    if (txt.indexOf("REKLAMNI SNIMKI") !== -1) return "REKLAMNI SNIMKI";
    if (txt.indexOf("REKLAMNI VIDEA") !== -1) return "MARAUDER-AI • REKLAMNI VIDEA";
    if (txt.indexOf("MARAUDER-AI") !== -1) return "MARAUDER-AI";
    if (txt.indexOf("CYBER SECURITY") !== -1) return "CYBER SECURITY";
    if (txt.indexOf("MARKETPLACE") !== -1) return "MARKETPLACE";
    if (txt === "SSU" || txt.indexOf("SSU ") === 0) return "SSU";
    return null;
  }

  function ensureSsuTrigger() {
    if (document.getElementById("dwaCleanSsuBtn")) return;
    var btn = document.createElement("button");
    btn.id = "dwaCleanSsuBtn";
    btn.type = "button";
    btn.textContent = "SSU";
    btn.setAttribute(
      "style",
      "margin:12px auto;display:block;padding:12px 22px;border-radius:10px;border:1px solid rgba(140,94,255,0.75);background:#121728;color:#fff;font-weight:700;cursor:pointer;"
    );
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      openSection("SSU");
    });
    if (document.body) document.body.appendChild(btn);
  }

  document.addEventListener(
    "click",
    function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("#dwaCleanModal")) return;
      var cur = ev.target;
      var matched = null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        matched = detectSection(cur);
        if (matched) break;
        cur = cur.parentNode;
      }
      if (!matched) return;
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      openSection(matched);
    },
    true
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureSsuTrigger, { once: true });
  } else {
    ensureSsuTrigger();
  }
})();
