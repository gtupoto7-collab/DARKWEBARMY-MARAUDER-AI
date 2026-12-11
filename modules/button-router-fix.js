(function () {
  function getBox() {
    var box = document.getElementById("dwaTorBox");
    if (box) return box;

    box = document.createElement("div");
    box.id = "dwaTorBox";
    box.setAttribute(
      "style",
      "position:fixed;inset:0;z-index:2147483647;background:rgba(4,6,12,0.92);display:none;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;"
    );

    box.innerHTML =
      '<div style="width:100%;max-width:560px;background:#121728;color:#fff;border:1px solid #8c5eff;border-radius:12px;padding:20px;position:relative;max-height:85vh;overflow:auto;">' +
      '<button id="dwaTorClose" type="button" style="position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:6px;border:1px solid #444;background:#222942;color:#fff;cursor:pointer;font-size:16px;">X</button>' +
      '<h3 id="dwaTorTitle" style="margin:0 36px 12px 0;color:#c5a8ff;font-size:18px;"></h3>' +
      '<div id="dwaTorBody" style="font-size:14px;line-height:1.5;"></div>' +
      "</div>";

    document.body.appendChild(box);

    var closeBox = function () {
      box.style.display = "none";
    };
    box.querySelector("#dwaTorClose").addEventListener("click", closeBox);
    box.addEventListener("click", function (ev) {
      if (ev.target === box) closeBox();
    });
    return box;
  }

  function showBox(title, html) {
    var box = getBox();
    box.querySelector("#dwaTorTitle").textContent = title;
    box.querySelector("#dwaTorBody").innerHTML = html;
    box.style.display = "flex";
  }

  function findButtonElement(target) {
    var cur = target;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.nodeType === 1) {
        var tag = (cur.tagName || "").toUpperCase();
        var cls = String(cur.className || "").toLowerCase();
        var id = String(cur.id || "").toLowerCase();
        if (
          tag === "BUTTON" ||
          tag === "A" ||
          tag === "SELECT" ||
          cur.getAttribute("role") === "button" ||
          cls.indexOf("btn") !== -1 ||
          cls.indexOf("card") !== -1 ||
          cls.indexOf("nav") !== -1 ||
          id.indexOf("btn") !== -1 ||
          id.indexOf("nav") !== -1 ||
          id.indexOf("card") !== -1
        ) {
          return cur;
        }
      }
      cur = cur.parentNode;
    }
    return target && target.nodeType === 1 ? target : null;
  }

  function resolveType(el) {
    if (!el) return null;
    var id = String(el.id || "").toLowerCase();
    var txt = String(el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();

    if (id.indexOf("admin") !== -1 || txt.indexOf("ADMIN") !== -1) return "admin";
    if (id.indexOf("auth") !== -1 || txt.indexOf("REGISTER") !== -1 || txt.indexOf("LOGIN") !== -1) return "auth";
    if (id.indexOf("forum") !== -1 || txt.indexOf("FORUM") !== -1) return "forum";
    if (id.indexOf("free") !== -1 || id.indexOf("card") !== -1 || txt.indexOf("FREE + CARD") !== -1) return "free";
    if (id.indexOf("telegram") !== -1 || txt.indexOf("TELEGRAM") !== -1) return "telegram";
    if (id.indexOf("stars") !== -1 || txt.indexOf("STARS BOT") !== -1) return "stars";
    if (id.indexOf("lang") !== -1 || txt.indexOf("БЪЛГАРСКИ") !== -1 || txt.indexOf("ENGLISH") !== -1 || txt.indexOf("РУССКИЙ") !== -1) return "lang";
    if (id.indexOf("marauder") !== -1 || txt.indexOf("MARAUDER-AI") !== -1) return "marauder";
    if (id.indexOf("cyber") !== -1 || txt.indexOf("CYBER SECURITY") !== -1) return "cyber";
    if (id.indexOf("market") !== -1 || txt.indexOf("MARKETPLACE") !== -1) return "market";
    if (id.indexOf("ssu") !== -1 || txt === "SSU" || txt.indexOf("SSU ") !== -1) return "ssu";
    return null;
  }

  function openType(kind) {
    if (kind === "admin") {
      showBox(
        "ADMIN — KACHVANE NA SNIMKA",
        '<p style="margin:0 0 10px;color:#cbd5f5;">Izberi snimka ot ustroystvoto:</p>' +
          '<input id="dwaAdminPick" type="file" accept="image/*" style="display:block;margin-bottom:12px;color:#fff;">' +
          '<div id="dwaAdminPrev"></div>'
      );
      setTimeout(function () {
        var inp = document.getElementById("dwaAdminPick");
        if (inp) {
          inp.onchange = function () {
            var f = inp.files && inp.files[0];
            if (!f) return;
            var url = URL.createObjectURL(f);
            document.getElementById("dwaAdminPrev").innerHTML =
              '<img src="' +
              url +
              '" style="max-width:100%;max-height:240px;border-radius:8px;border:1px solid #455;">' +
              '<div style="margin-top:8px;color:#8ef5b5;">Fayl: ' +
              f.name +
              "</div>";
          };
        }
      }, 0);
      return;
    }

    if (kind === "auth") {
      showBox(
        "REGISTER / LOGIN",
        '<input type="email" placeholder="Gmail / Email" style="width:100%;padding:9px;margin-bottom:8px;border-radius:6px;border:1px solid #3a456b;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input type="password" placeholder="Parola 1" style="width:100%;padding:9px;margin-bottom:8px;border-radius:6px;border:1px solid #3a456b;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<input type="password" placeholder="Parola 2" style="width:100%;padding:9px;margin-bottom:10px;border-radius:6px;border:1px solid #3a456b;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
          '<button type="button" id="dwaAuthOk" style="padding:9px 14px;border-radius:6px;border:0;background:#7c4dff;color:#fff;cursor:pointer;">Vhod / Registraciya</button>' +
          '<div id="dwaAuthRes" style="margin-top:8px;color:#8ef5b5;"></div>'
      );
      setTimeout(function () {
        var b = document.getElementById("dwaAuthOk");
        if (b) {
          b.onclick = function () {
            document.getElementById("dwaAuthRes").textContent = "Formata e aktivna v Tor.";
          };
        }
      }, 0);
      return;
    }

    if (kind === "forum") {
      showBox("FORUM (FULL)", "<p style='margin:0;color:#cbd5f5;'>Forum sekciya — aktivna v Tor.</p>");
      return;
    }
    if (kind === "free") {
      showBox("FREE + CARD GEN", "<p style='margin:0;color:#cbd5f5;'>FREE + CARD GEN — aktivna v Tor.</p>");
      return;
    }
    if (kind === "telegram") {
      showBox("TELEGRAM GRUPA", "<p style='margin:0;color:#cbd5f5;'>Telegram grupa — aktivna v Tor.</p>");
      return;
    }
    if (kind === "stars") {
      showBox("STARS BOT", "<p style='margin:0;color:#cbd5f5;'>Stars Bot — aktiven v Tor.</p>");
      return;
    }
    if (kind === "lang") {
      showBox(
        "EZIK / LANGUAGE",
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="dwaLangPick" data-lang="BG" style="padding:8px 14px;border-radius:6px;border:0;background:#7c4dff;color:#fff;cursor:pointer;">BG</button>' +
          '<button type="button" class="dwaLangPick" data-lang="EN" style="padding:8px 14px;border-radius:6px;border:0;background:#2b385e;color:#fff;cursor:pointer;">EN</button>' +
          '<button type="button" class="dwaLangPick" data-lang="RU" style="padding:8px 14px;border-radius:6px;border:0;background:#2b385e;color:#fff;cursor:pointer;">RU</button>' +
          "</div>"
      );
      setTimeout(function () {
        var list = document.querySelectorAll(".dwaLangPick");
        for (var i = 0; i < list.length; i++) {
          list[i].onclick = function () {
            document.documentElement.lang = this.getAttribute("data-lang").toLowerCase();
            document.getElementById("dwaTorBox").style.display = "none";
          };
        }
      }, 0);
      return;
    }
    if (kind === "marauder") {
      showBox("MARAUDER-AI", "<p style='margin:0;color:#cbd5f5;'>7 MARAUDER-DARK AGENTS — otvoreno.</p>");
      return;
    }
    if (kind === "cyber") {
      showBox("CYBER SECURITY", "<p style='margin:0;color:#cbd5f5;'>SCRIPTS & DEFENSE — otvoreno.</p>");
      return;
    }
    if (kind === "market") {
      showBox("MARKETPLACE", "<p style='margin:0;color:#cbd5f5;'>PROJECTS • MEDIA • FILES — otvoreno.</p>");
      return;
    }
    if (kind === "ssu") {
      if (typeof window.DWA_OPEN_SSU === "function") window.DWA_OPEN_SSU();
      else showBox("SSU", "<p style='margin:0;color:#cbd5f5;'>SSU modul — aktiven.</p>");
    }
  }

  document.addEventListener(
    "click",
    function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("#dwaTorBox")) return;
      var btn = findButtonElement(ev.target);
      var kind = resolveType(btn);
      if (!kind) return;
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      openType(kind);
    },
    true
  );
})();
