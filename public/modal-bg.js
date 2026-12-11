(function () {
  const SELECTORS = [
    "[role='dialog']",
    ".modal",
    ".modal-content",
    ".modal-dialog",
    ".popup",
    ".drawer",
    ".tab-pane",
    ".tab-content > div",
    ".section-panel",
    "[data-modal]",
    "[id*='modal']",
    "[id*='popup']",
    "[id*='drawer']",
    "[id*='panel']",
    "[class*='modal']",
    "[class*='popup']",
    "[class*='drawer']"
  ];

  function applyBgToOpenedWindows() {
    const nodes = Array.from(document.querySelectorAll(SELECTORS.join(",")));
    nodes.forEach((el) => {
      if (!el || el.tagName === "BODY" || el.tagName === "HTML") return;
      if (el.id === "dwa-under-banner-bg") return;

      const rect = el.getBoundingClientRect();
      // Slagame go na realni po-golemi prozorci / sektsii, ne na malki butoncheta
      if (rect.width >= 260 && rect.height >= 140) {
        el.classList.add("dwa-modal-bg-target");
      }
    });
  }

  function init() {
    applyBgToOpenedWindows();

    const observer = new MutationObserver(() => {
      applyBgToOpenedWindows();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "open", "aria-hidden"]
    });

    document.addEventListener("click", () => {
      setTimeout(applyBgToOpenedWindows, 50);
      setTimeout(applyBgToOpenedWindows, 250);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
