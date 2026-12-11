(function () {
  function buildSsuPanelHtml() {
    return (
      '<p style="margin:0 0 12px;color:#cbd5f5;">SSU — System & Security Unit modul (aktiven v Tor i Render):</p>' +
      '<div style="display:grid;gap:10px;">' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;">' +
          '<strong style="color:#c5a8ff;">Status:</strong> <span style="color:#8ef5b5;">ONLINE</span>' +
        '</div>' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;">' +
          '<strong style="color:#c5a8ff;">Bystri deystviya:</strong>' +
          '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button id="dwaSsuPingBtn" type="button" style="padding:8px 12px;border-radius:6px;border:0;background:#7c4dff;color:#fff;cursor:pointer;">Proveri SSU</button>' +
          '</div>' +
          '<div id="dwaSsuOut" style="margin-top:8px;color:#9be7ff;font-size:13px;"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function openSsuModal() {
    var html = buildSsuPanelHtml();
    var existing = document.getElementById("ssuModal");
    if (existing) {
      existing.classList.add("active", "open", "show");
      existing.hidden = false;
      existing.style.setProperty("display", "flex", "important");
      existing.style.setProperty("z-index", "99999", "important");
    }

    var box = document.getElementById("dwaTorBox");
    if (!box) {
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
      var closeFn = function () { box.style.display = "none"; };
      box.querySelector("#dwaTorClose").addEventListener("click", closeFn);
      box.addEventListener("click", function (ev) { if (ev.target === box) closeFn(); });
    }

    box.querySelector("#dwaTorTitle").textContent = "SSU";
    box.querySelector("#dwaTorBody").innerHTML = html;
    box.style.display = "flex";

    setTimeout(function () {
      var pingBtn = document.getElementById("dwaSsuPingBtn");
      var out = document.getElementById("dwaSsuOut");
      if (pingBtn && out) {
        pingBtn.onclick = function () {
          out.textContent = "SSU modulut e aktiven i gotov.";
        };
      }
    }, 0);
  }

  function injectSsuCard() {
    if (document.getElementById("ssuCardBtn")) return;

    var marketEl = null;
    var all = document.querySelectorAll("button, a, div, section, [role='button']");
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
      if (t.indexOf("MARKETPLACE") !== -1 && all[i].children.length <= 5) {
        marketEl = all[i];
        break;
      }
    }

    var card = document.createElement("button");
    card.id = "ssuCardBtn";
    card.type = "button";
    card.textContent = "SSU";
    card.setAttribute(
      "style",
      "margin-top:10px;padding:12px 18px;border-radius:10px;border:1px solid rgba(140,94,255,0.65);background:rgba(18,23,40,0.92);color:#fff;font-weight:700;letter-spacing:1px;cursor:pointer;"
    );
    card.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openSsuModal();
    });

    if (marketEl && marketEl.parentNode) {
      marketEl.parentNode.insertBefore(card, marketEl.nextSibling);
    } else if (document.body) {
      document.body.appendChild(card);
    }
  }

  window.DWA_OPEN_SSU = openSsuModal;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectSsuCard, { once: true });
  } else {
    injectSsuCard();
  }
})();
