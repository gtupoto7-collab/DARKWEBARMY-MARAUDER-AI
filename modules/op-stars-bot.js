(function () {
  function openStarsBotPage() {
    window.DWA_OPEN_PAGE({
      title: "STARS BOT",
      existingIds: ["starsBotModal", "starsModal", "botModal"],
      fnNames: ["openStarsBotModal"],
      html:
        '<p style="margin:0 0 12px;color:#cbd5f5;">STARS BOT — komandi i paketi.</p>' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;color:#9be7ff;">Status: Online</div>'
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#starsBotNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "starsBotNavBtn" || txt.indexOf("STARS BOT") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openStarsBotPage();
    }
  }, true);
})();
