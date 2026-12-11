(function () {
  function openSsuPage() {
    window.DWA_OPEN_PAGE({
      title: "SSU",
      existingIds: ["ssuModal"],
      fnNames: ["openSsuModal", "DWA_OPEN_SSU"],
      html:
        '<p style="margin:0 0 10px;color:#cbd5f5;">SSU — nov rabotesht modul:</p>' +
        '<button id="opSsuCheckBtn" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Start SSU</button>' +
        '<div id="opSsuStatus" style="margin-top:10px;color:#8ef5b5;"></div>',
      onMount: function () {
        var btn = document.getElementById("opSsuCheckBtn");
        if (btn) {
          btn.onclick = function () {
            document.getElementById("opSsuStatus").textContent = "SSU modulut raboti.";
          };
        }
      }
    });
  }

  function ensureSsuButton() {
    if (document.getElementById("opSsuTriggerBtn")) return;
    var btn = document.createElement("button");
    btn.id = "opSsuTriggerBtn";
    btn.type = "button";
    btn.textContent = "SSU";
    btn.setAttribute(
      "style",
      "margin:10px auto;display:block;padding:12px 22px;border-radius:10px;border:1px solid rgba(140,94,255,0.7);background:#121728;color:#fff;font-weight:700;cursor:pointer;"
    );
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openSsuPage();
    });
    if (document.body) document.body.appendChild(btn);
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("button, a, div, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "opSsuTriggerBtn" || txt === "SSU") {
      e.preventDefault();
      e.stopPropagation();
      openSsuPage();
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureSsuButton, { once: true });
  } else {
    ensureSsuButton();
  }
})();
