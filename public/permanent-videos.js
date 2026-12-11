(function () {
  const PERMANENT_CLIPS = [
    { id: "clip-11", code: "VIDEO #11", title: "DARKWEBARMY — STREAM 11", src: "/videos/11.mp4" },
    { id: "clip-22", code: "VIDEO #22", title: "DARKWEBARMY — STREAM 22", src: "/videos/22.mp4" },
    { id: "clip-33", code: "VIDEO #33", title: "DARKWEBARMY — STREAM 33", src: "/videos/33.mp4" }
  ];

  function mountPermanentVideos() {
    if (document.getElementById("dwa-permanent-videos")) return;

    const section = document.createElement("section");
    section.id = "dwa-permanent-videos";

    const cardsHtml = PERMANENT_CLIPS.map(
      (clip) => `
        <article class="dwa-pv-card">
          <video src="${clip.src}" controls playsinline preload="metadata"></video>
          <div class="dwa-pv-info">
            <span class="dwa-pv-name">${clip.title}</span>
            <span class="dwa-pv-tag">${clip.code}</span>
          </div>
        </article>
      `
    ).join("");

    section.innerHTML = `
      <div class="dwa-pv-banner">/// DARKWEBARMY LIVE ARCHIVE — PERMANENT VIDEOS (11 / 22 / 33) ///</div>
      <div class="dwa-pv-grid">${cardsHtml}</div>
    `;

    // Slagame go otdolu pod sushtestvuvashtite optsiite (vutre v glavnata oblast ako ima takava, ili v kraya na body)
    const belowMenu = document.getElementById("dwa-below-menu-bg") || document.getElementById("dwa-under-banner-bg");
    if (belowMenu) {
      belowMenu.appendChild(section);
    } else {
      document.body.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountPermanentVideos);
  } else {
    mountPermanentVideos();
  }
})();
