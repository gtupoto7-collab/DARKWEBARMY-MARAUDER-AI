(function () {
  function mountBgUnderTwoBars() {
    if (document.getElementById("dwa-under-2bars-bg")) return;

    const candidates = Array.from(document.querySelectorAll("div, section, nav, header"));
    let secondBar = null;

    for (const el of candidates) {
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("AUTO-PAYOUT") || txt.includes("DARENIE")) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 18 && rect.height < 180 && rect.width > 350) {
          secondBar = el;
        }
      }
    }

    if (!secondBar || !secondBar.parentNode) return;

    const parent = secondBar.parentNode;
    const wrapper = document.createElement("div");
    wrapper.id = "dwa-under-2bars-bg";

    const photoLayer = document.createElement("div");
    photoLayer.className = "dwa-bg4-photo";
    wrapper.appendChild(photoLayer);

    const nodesAfter = [];
    let cur = secondBar.nextSibling;
    while (cur) {
      const next = cur.nextSibling;
      if (cur.nodeType === 1) {
        nodesAfter.push(cur);
      }
      cur = next;
    }

    if (!nodesAfter.length) return;

    parent.insertBefore(wrapper, nodesAfter[0]);
    nodesAfter.forEach((n) => wrapper.appendChild(n));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBgUnderTwoBars);
  } else {
    mountBgUnderTwoBars();
  }
  setTimeout(mountBgUnderTwoBars, 500);
})();
