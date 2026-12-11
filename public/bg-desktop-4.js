(function () {
  function applyBelowMenuBackground() {
    if (document.getElementById("dwa-below-menu-bg")) return;

    const all = Array.from(document.querySelectorAll("nav, header, div, section"));
    let menuAnchor = null;

    for (const el of all) {
      const txt = (el.textContent || "").toUpperCase();
      const hasMenu =
        txt.includes("LOGIN") &&
        txt.includes("REGISTRATION") &&
        txt.includes("MARKETPLACE") &&
        txt.includes("ADMIN PANEL");

      if (hasMenu) {
        const r = el.getBoundingClientRect();
        if (r.height > 20 && r.height < 240 && r.width > 360) {
          menuAnchor = el;
          break;
        }
      }
    }

    if (!menuAnchor || !menuAnchor.parentNode) return;

    const parent = menuAnchor.parentNode;
    const wrap = document.createElement("div");
    wrap.id = "dwa-below-menu-bg";

    const nodesToWrap = [];
    let cur = menuAnchor.nextSibling;
    while (cur) {
      const next = cur.nextSibling;
      if (cur.nodeType === 1) {
        nodesToWrap.push(cur);
      }
      cur = next;
    }

    if (!nodesToWrap.length) return;

    parent.insertBefore(wrap, nodesToWrap[0]);
    nodesToWrap.forEach((n) => wrap.appendChild(n));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyBelowMenuBackground);
  } else {
    applyBelowMenuBackground();
  }
})();
