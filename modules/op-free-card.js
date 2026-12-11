(function () {
  function openFreeCardPage() {
    window.DWA_OPEN_PAGE({
      title: "FREE + CARD GEN",
      existingIds: ["freeCardModal", "cardGenModal", "freeModal"],
      fnNames: ["openFreeCardModal", "openCardGenModal"],
      html:
        '<button id="opGenBtn" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Generiray</button>' +
        '<div id="opGenBox" style="margin-top:12px;padding:12px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;font-family:monospace;color:#9be7ff;">—</div>',
      onMount: function () {
        var btn = document.getElementById("opGenBtn");
        if (btn) {
          btn.onclick = function () {
            var r = function () { return String(Math.floor(1000 + Math.random() * 9000)); };
            document.getElementById("opGenBox").textContent =
              "4532 " + r() + " " + r() + " " + r() + " | EXP 12/29 | CVV " + Math.floor(100 + Math.random() * 899);
          };
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#freeCardNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "freeCardNavBtn" || txt.indexOf("FREE + CARD") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openFreeCardPage();
    }
  }, true);
})();
