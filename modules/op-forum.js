(function () {
  function openForumPage() {
    window.DWA_OPEN_PAGE({
      title: "FORUM (FULL)",
      existingIds: ["forumModal", "communityModal"],
      fnNames: ["openForumModal"],
      html:
        '<textarea id="opForumText" rows="3" placeholder="Napishi novo suobshtenie..." style="width:100%;padding:10px;border-radius:8px;border:1px solid #384366;background:#0b0f1c;color:#fff;box-sizing:border-box;"></textarea>' +
        '<button id="opForumSend" type="button" style="margin-top:10px;padding:10px 16px;border-radius:8px;border:0;background:#7c4dff;color:#fff;font-weight:600;cursor:pointer;">Publikuvay</button>' +
        '<ul id="opForumFeed" style="margin:12px 0 0;padding-left:18px;color:#e6ecff;"></ul>',
      onMount: function () {
        var btn = document.getElementById("opForumSend");
        if (btn) {
          btn.onclick = function () {
            var ta = document.getElementById("opForumText");
            var val = (ta?.value || "").trim();
            if (!val) return;
            var li = document.createElement("li");
            li.textContent = val;
            document.getElementById("opForumFeed")?.prepend(li);
            ta.value = "";
          };
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("#forumNavBtn, button, a, [role='button']");
    if (!el) return;
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (el.id === "forumNavBtn" || txt.indexOf("FORUM") !== -1) {
      e.preventDefault();
      e.stopPropagation();
      openForumPage();
    }
  }, true);
})();
