(function () {
  function ensureBg4() {
    if (!document.getElementById("dwa-bg4-fixed")) {
      const bg = document.createElement("div");
      bg.id = "dwa-bg4-fixed";
      document.body.prepend(bg);
    }

    if (document.getElementById("dwa-brutal-zone")) return;

    const els = Array.from(document.querySelectorAll("div, section, nav, header"));
    let payoutBar = null;
    for (const el of els) {
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("AUTO-PAYOUT") || txt.includes("DARENIE")) {
        const r = el.getBoundingClientRect();
        if (r.height > 18 && r.height < 180 && r.width > 350) {
          payoutBar = el;
        }
      }
    }

    if (!payoutBar || !payoutBar.parentNode) return;

    const zone = document.createElement("div");
    zone.id = "dwa-brutal-zone";

    const toMove = [];
    let cur = payoutBar.nextSibling;
    while (cur) {
      const next = cur.nextSibling;
      if (cur.nodeType === 1) toMove.push(cur);
      cur = next;
    }

    if (!toMove.length) return;
    payoutBar.parentNode.insertBefore(zone, toMove[0]);
    toMove.forEach((n) => zone.appendChild(n));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureBg4);
  } else {
    ensureBg4();
  }
  setTimeout(ensureBg4, 600);
})();
