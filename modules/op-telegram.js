(function () {
  function openTelegramPage() {
    window.DWA_OPEN_PAGE({
      title: "TELEGRAM GRUPA",
      existingIds: ["telegramModal", "tgModal"],
      fnNames: ["openTelegramModal"],
      html:
        '<p style="margin:0 0 12px;color:#cbd5f5;">Telegram grupa — byrz dostup i informaciq.</p>' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;color:#9be7ff;">Status: Aktivna</div>'
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#telegramNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "telegramNavBtn" || txt.indexOf("TELEGRAM") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openTelegramPage();
    }
  }, true);
})();
