(function () {
  function openLangPage() {
    window.DWA_OPEN_PAGE({
      title: "EZIK / LANGUAGE",
      html:
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="opLangPick" data-lang="bg" style="padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">BG (Български)</button>' +
          '<button type="button" class="opLangPick" data-lang="en" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">EN (English)</button>' +
          '<button type="button" class="opLangPick" data-lang="ru" style="padding:10px 16px;border-radius:8px;border:0;background:#27355c;color:#fff;font-weight:600;cursor:pointer;">RU (Русский)</button>' +
        '</div>',
      onMount: function (box) {
        var btns = box.querySelectorAll(".opLangPick");
        for (var i = 0; i < btns.length; i++) {
          btns[i].onclick = function () {
            var code = this.getAttribute("data-lang") || "bg";
            document.documentElement.lang = code;
            try { localStorage.setItem("dwa_lang", code.toUpperCase()); } catch (_) {}
            box.style.display = "none";
          };
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#langSelect, select, button, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "langSelect" || txt.indexOf("БЪЛГАРСКИ") !== -1 || txt.indexOf("ENGLISH") !== -1 || txt.indexOf("РУССКИЙ") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openLangPage();
    }
  }, true);
})();
