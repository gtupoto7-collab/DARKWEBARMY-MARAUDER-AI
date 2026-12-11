(function () {
  function openCyberPage() {
    window.DWA_OPEN_PAGE({
      title: "CYBER SECURITY",
      existingIds: ["cyberModal", "securityModal"],
      fnNames: ["openCyberModal"],
      html:
        '<p style="margin:0 0 10px;color:#cbd5f5;">SCRIPTS & DEFENSE — moduli za zashtita i analiz:</p>' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;color:#9be7ff;">Modul CYBER SECURITY e aktiven.</div>'
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("button, a, div, [role='button'], .card");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (txt === "CYBER SECURITY" || txt.indexOf("CYBER SECURITY ") === 0 || txt.indexOf("SCRIPTS & DEFENSE") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openCyberPage();
    }
  }, true);
})();
