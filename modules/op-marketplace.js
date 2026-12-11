(function () {
  function openMarketplacePage() {
    window.DWA_OPEN_PAGE({
      title: "MARKETPLACE",
      existingIds: ["marketplaceModal", "marketModal", "shopModal"],
      fnNames: ["openMarketplaceModal"],
      html:
        '<p style="margin:0 0 10px;color:#cbd5f5;">PROJECTS • MEDIA • FILES — katalog i resursi:</p>' +
        '<div style="padding:10px;border-radius:8px;background:#0b0f1c;border:1px solid #384366;color:#9be7ff;">Modul MARKETPLACE e aktiven.</div>'
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("button, a, div, [role='button'], .card");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (txt === "MARKETPLACE" || txt.indexOf("MARKETPLACE ") === 0 || txt.indexOf("PROJECTS • MEDIA • FILES") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openMarketplacePage();
    }
  }, true);
})();
