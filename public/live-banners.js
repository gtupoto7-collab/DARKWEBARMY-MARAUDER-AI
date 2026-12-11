(function () {
  function attachFxOverlay(el) {
    if (!el || el.querySelector(".dwa-live-fx-overlay")) return;
    const fx = document.createElement("span");
    fx.className = "dwa-live-fx-overlay";
    fx.setAttribute("aria-hidden", "true");
    el.appendChild(fx);
  }

  function animateBanners() {
    const candidates = Array.from(document.querySelectorAll("div, section, figure, article, a, img"));
    const visualBoxes = candidates.filter((el) => {
      if (el.closest("nav") || el.closest("button")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 420 && r.height > 75 && r.height < 360 && r.top < 420;
    });

    // Сортираме отгоре надолу: първият голям банер е червеният MARAUDER, вторият е лилавият MARAUDER-AI
    visualBoxes.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);

    const uniqueRows = [];
    for (const box of visualBoxes) {
      const top = Math.round(box.getBoundingClientRect().top / 20);
      if (!uniqueRows.some((x) => Math.abs(Math.round(x.getBoundingClientRect().top / 20) - top) <= 1)) {
        uniqueRows.push(box);
      }
    }

    if (uniqueRows[0]) {
      uniqueRows[0].classList.add("dwa-live-banner-red");
      attachFxOverlay(uniqueRows[0]);
    }
    if (uniqueRows[1]) {
      uniqueRows[1].classList.add("dwa-live-banner-purple");
      attachFxOverlay(uniqueRows[1]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", animateBanners);
  } else {
    animateBanners();
  }
  setTimeout(animateBanners, 500);
})();
