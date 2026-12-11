(function () {
  window.DWA_OPEN_PAGE = function (opts) {
    opts = opts || {};
    var title = opts.title || "MODULE";
    var bodyHtml = opts.html || "";
    var existingIds = opts.existingIds || [];
    var fnNames = opts.fnNames || [];

    for (var i = 0; i < fnNames.length; i++) {
      var fnName = fnNames[i];
      if (typeof window[fnName] === "function") {
        try {
          window[fnName]();
        } catch (_) {}
      }
    }

    for (var j = 0; j < existingIds.length; j++) {
      var el = document.getElementById(existingIds[j]);
      if (el) {
        el.classList.add("active", "open", "show");
        el.hidden = false;
        el.removeAttribute("hidden");
        el.style.setProperty("display", "flex", "important");
        el.style.setProperty("opacity", "1", "important");
        el.style.setProperty("visibility", "visible", "important");
        el.style.setProperty("z-index", "99999", "important");
        var st = window.getComputedStyle(el);
        if (st && st.display !== "none") {
          return el;
        }
      }
    }

    var box = document.getElementById("dwaRenderCloneModal");
    if (!box) {
      box = document.createElement("div");
      box.id = "dwaRenderCloneModal";
      box.setAttribute(
        "style",
        "position:fixed;inset:0;z-index:2147483647;background:rgba(5,7,14,0.92);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;"
      );
      box.innerHTML =
        '<div style="width:100%;max-width:600px;background:#111626;color:#f3f6ff;border:1px solid rgba(140,94,255,0.7);border-radius:14px;padding:22px;position:relative;max-height:88vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,0.7);">' +
          '<button id="dwaRenderCloneClose" type="button" style="position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#222944;color:#fff;font-size:16px;cursor:pointer;">X</button>' +
          '<h3 id="dwaRenderCloneTitle" style="margin:0 40px 14px 0;color:#c5a8ff;font-size:19px;letter-spacing:0.5px;"></h3>' +
          '<div id="dwaRenderCloneBody" style="font-size:14px;line-height:1.55;"></div>' +
        "</div>";
      document.body.appendChild(box);

      var closeModal = function () {
        box.style.display = "none";
      };
      box.querySelector("#dwaRenderCloneClose").addEventListener("click", closeModal);
      box.addEventListener("click", function (e) {
        if (e.target === box) closeModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && box.style.display !== "none") closeModal();
      });
    }

    box.querySelector("#dwaRenderCloneTitle").textContent = title;
    box.querySelector("#dwaRenderCloneBody").innerHTML = bodyHtml;
    box.style.display = "flex";

    if (typeof opts.onMount === "function") {
      setTimeout(function () {
        opts.onMount(box);
      }, 0);
    }
    return box;
  };
})();
