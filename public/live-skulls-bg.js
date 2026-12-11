(function () {
  function initAliveBanners() {
    const boxes = Array.from(document.querySelectorAll("div, section, figure, article, a, img"))
      .filter((el) => {
        if (el.closest("nav") || el.closest("button") || el.id === "dwa-neon-skulls-bg") return false;
        const r = el.getBoundingClientRect();
        return r.width > 420 && r.height > 75 && r.height < 360 && r.top < 420;
      })
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);

    const rows = [];
    for (const el of boxes) {
      const topBucket = Math.round(el.getBoundingClientRect().top / 20);
      if (!rows.some((x) => Math.abs(Math.round(x.getBoundingClientRect().top / 20) - topBucket) <= 1)) {
        rows.push(el);
      }
    }

    if (rows[0]) {
      rows[0].classList.add("dwa-alive-red");
      if (!rows[0].querySelector(".dwa-alive-sheen")) {
        const s = document.createElement("span");
        s.className = "dwa-alive-sheen";
        rows[0].appendChild(s);
      }
    }

    if (rows[1]) {
      rows[1].classList.add("dwa-alive-purple");
      if (!rows[1].querySelector(".dwa-alive-sheen")) {
        const s = document.createElement("span");
        s.className = "dwa-alive-sheen";
        rows[1].appendChild(s);
      }
    }
  }

  function initNeonSkullsBg() {
    if (document.getElementById("dwa-neon-skulls-bg")) return;

    const layer = document.createElement("div");
    layer.id = "dwa-neon-skulls-bg";
    layer.setAttribute("aria-hidden", "true");

    const spots = [
      { left: "6%", top: "24%", size: "44px", delay: "0s" },
      { left: "18%", top: "48%", size: "58px", delay: "0.35s" },
      { left: "32%", top: "30%", size: "38px", delay: "0.7s" },
      { left: "48%", top: "56%", size: "64px", delay: "1.05s" },
      { left: "64%", top: "34%", size: "46px", delay: "0.45s" },
      { left: "78%", top: "52%", size: "56px", delay: "0.9s" },
      { left: "90%", top: "28%", size: "42px", delay: "1.25s" },
      { left: "12%", top: "76%", size: "52px", delay: "0.6s" },
      { left: "29%", top: "84%", size: "46px", delay: "1.1s" },
      { left: "54%", top: "78%", size: "60px", delay: "0.25s" },
      { left: "73%", top: "82%", size: "48px", delay: "0.8s" },
      { left: "88%", top: "74%", size: "54px", delay: "1.4s" }
    ];

    spots.forEach((sp) => {
      const skull = document.createElement("span");
      skull.className = "dwa-neon-skull-item";
      skull.textContent = "☠";
      skull.style.left = sp.left;
      skull.style.top = sp.top;
      skull.style.fontSize = sp.size;
      skull.style.animationDelay = `${sp.delay}, ${sp.delay}`;
      layer.appendChild(skull);
    });

    document.body.prepend(layer);

    const els = Array.from(document.querySelectorAll("div, section, nav, header"));
    let anchor = null;
    for (const el of els) {
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("AUTO-PAYOUT") || txt.includes("DARENIE")) {
        const r = el.getBoundingClientRect();
        if (r.height > 18 && r.height < 180 && r.width > 350) {
          anchor = el;
        }
      }
    }

    if (anchor && anchor.parentNode && !document.getElementById("dwa-brutal-stage")) {
      const stage = document.createElement("div");
      stage.id = "dwa-brutal-stage";
      const rest = [];
      let cur = anchor.nextSibling;
      while (cur) {
        const next = cur.nextSibling;
        if (cur.nodeType === 1) rest.push(cur);
        cur = next;
      }
      if (rest.length) {
        anchor.parentNode.insertBefore(stage, rest[0]);
        rest.forEach((n) => stage.appendChild(n));
      }
    }
  }

  function runAll() {
    initAliveBanners();
    initNeonSkullsBg();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAll);
  } else {
    runAll();
  }
  setTimeout(runAll, 500);
})();
