(function () {
  function openRegisterPage() {
    window.DWA_OPEN_PAGE({
      title: "REGISTER / LOGIN",
      existingIds: ["authModal", "loginModal", "registerModal"],
      fnNames: ["openAuthModal", "openLoginModal"],
      html:
        '<p style="margin:0 0 10px;color:#cbd5f5;">Vhod / Registraciq s Gmail i 2 paroli:</p>' +
        '<input id="opRegEmail" type="email" placeholder="Gmail / Email" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
        '<input id="opRegPass1" type="password" placeholder="Parola 1" style="width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
        '<input id="opRegPass2" type="password" placeholder="Parola 2" style="width:100%;padding:10px;margin-bottom:12px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;">' +
        '<button id="opRegSubmit" type="button" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Potvurdi</button>' +
        '<div id="opRegMsg" style="margin-top:10px;color:#8ef5b5;"></div>',
      onMount: function () {
        var btn = document.getElementById("opRegSubmit");
        if (btn) {
          btn.onclick = function () {
            var em = (document.getElementById("opRegEmail")?.value || "").trim();
            document.getElementById("opRegMsg").textContent = em ? "Profil: " + em : "Vuvedi Gmail/email.";
          };
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#authNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "authNavBtn" || txt.indexOf("REGISTER") !== -1 || txt.indexOf("LOGIN") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openRegisterPage();
    }
  }, true);
})();
