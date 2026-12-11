(function () {
  const VIDEOS = [
    { label: "CLIP 11", title: "DARKWEBARMY — VIDEO #11", src: "/videos/11.mp4" },
    { label: "CLIP 22", title: "DARKWEBARMY — VIDEO #22", src: "/videos/22.mp4" },
    { label: "CLIP 33", title: "DARKWEBARMY — VIDEO #33", src: "/videos/33.mp4" }
  ];

  function findPayoutAnchor() {
    const els = Array.from(document.querySelectorAll("div, section, footer, nav, header"));
    let target = null;
    for (const el of els) {
      if (el.id === "dwa-synced-stage" || el.closest("#dwa-synced-stage")) continue;
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("AUTO-PAYOUT") || txt.includes("DARENIE")) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 18 && rect.height < 180 && rect.width > 350) {
          target = el;
        }
      }
    }
    return target;
  }

  function syncStage() {
    if (document.getElementById("dwa-synced-stage")) return;

    const anchor = findPayoutAnchor();
    if (!anchor || !anchor.parentNode) return;

    const parent = anchor.parentNode;
    const stage = document.createElement("div");
    stage.id = "dwa-synced-stage";

    const videoShelf = document.createElement("div");
    videoShelf.className = "dwa-video-shelf";
    videoShelf.innerHTML = `
      <div class="dwa-sync-divider">/// DARKWEBARMY LIVE REEL — VIDEATA (11 / 22 / 33) ///</div>
      <div class="dwa-sync-videos-grid">
        ${VIDEOS.map(
          (v) => `
            <article class="dwa-sync-video-card">
              <video src="${v.src}" controls playsinline preload="metadata"></video>
              <div class="dwa-sync-video-meta">
                <span>${v.title}</span>
                <span class="dwa-sync-badge">${v.label}</span>
              </div>
            </article>
          `
        ).join("")}
      </div>
      <div class="dwa-sync-divider">/// MARKETPLACE & KONTROL PANEL ///</div>
    `;

    const innerContent = document.createElement("div");
    innerContent.className = "dwa-inner-content";

    const restNodes = [];
    let cur = anchor.nextSibling;
    while (cur) {
      const next = cur.nextSibling;
      if (cur.nodeType === 1) {
        restNodes.push(cur);
      }
      cur = next;
    }

    parent.insertBefore(stage, anchor.nextSibling);
    stage.appendChild(videoShelf);
    stage.appendChild(innerContent);

    restNodes.forEach((n) => innerContent.appendChild(n));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncStage);
  } else {
    syncStage();
  }
})();
