(function () {
  function openAdminPage() {
    window.DWA_OPEN_PAGE({
      title: "ADMIN — KACHVANE NA SNIMKA",
      existingIds: ["adminModal", "adminPanelModal"],
      fnNames: ["openAdminModal", "openAdminPanel"],
      html:
        '<p style="margin:0 0 10px;color:#cbd5f5;">Izberi snimka ot ustroystvoto:</p>' +
        '<input id="opAdminFile" type="file" accept="image/*" style="display:block;margin-bottom:12px;color:#fff;">' +
        '<div id="opAdminPreview"></div>' +
        '<div id="opAdminInfo" style="margin-top:8px;color:#8ef5b5;"></div>',
      onMount: function () {
        var inp = document.getElementById("opAdminFile");
        if (inp) {
          inp.onchange = function () {
            var file = inp.files && inp.files[0];
            if (!file) return;
            var url = URL.createObjectURL(file);
            document.getElementById("opAdminPreview").innerHTML =
              '<img src="' + url + '" style="max-width:100%;max-height:260px;border-radius:10px;border:1px solid #384366;">';
            document.getElementById("opAdminInfo").textContent =
              "Izbrana snimka: " + file.name + " (" + Math.round(file.size / 1024) + " KB)";
          };
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#adminNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "adminNavBtn" || txt.indexOf("ADMIN") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openAdminPage();
    }
  }, true);
})();
