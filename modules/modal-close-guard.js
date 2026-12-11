(function () {
  if (!window.DWA_MODS) return;

  window.DWA_MODS.register("modal-close-guard", function () {
    function closeOverlayElement(overlay) {
      if (!overlay) return;
      overlay.classList.remove("active");
      overlay.style.display = "none";
    }

    function closeTopModal(triggerEl) {
      if (triggerEl) {
        const parentModal = triggerEl.closest(".modal-overlay, [role='dialog'], .modal, .drawer, .popup");
        if (parentModal) {
          closeOverlayElement(parentModal);
          return true;
        }
      }

      const activeOverlays = Array.from(document.querySelectorAll(".modal-overlay"))
        .filter((el) => {
          const st = window.getComputedStyle(el);
          return el.classList.contains("active") || st.display !== "none";
        });

      if (activeOverlays.length > 0) {
        activeOverlays.sort((a, b) => {
          const za = parseInt(window.getComputedStyle(a).zIndex || "0", 10) || 0;
          const zb = parseInt(window.getComputedStyle(b).zIndex || "0", 10) || 0;
          return zb - za;
        });
        closeOverlayElement(activeOverlays[0]);
        return true;
      }

      return false;
    }

    document.addEventListener("click", function (e) {
      const target = e.target;
      if (!target || !(target instanceof Element)) return;

      const closeBtn = target.closest(
        ".close-btn, [data-close], [data-dismiss], button[aria-label='Close'], button[aria-label='close']"
      );

      if (closeBtn) {
        const txt = (closeBtn.textContent || "").trim().toUpperCase();
        if (closeBtn.matches(".close-btn, [data-close], [data-dismiss]") || txt === "X" || txt === "✕" || txt === "×") {
          const closed = closeTopModal(closeBtn);
          if (closed) {
            e.preventDefault();
            e.stopPropagation();
          }
          return;
        }
      }

      if (target.classList.contains("modal-overlay")) {
        closeOverlayElement(target);
      }
    }, true);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeTopModal(null);
      }
    });

    window.DWA_AUDIT_UI = function () {
      const selectors = [
        "#authNavBtn",
        "#forumNavBtn",
        "#freeCardNavBtn",
        "#telegramNavBtn",
        "#starsBotNavBtn",
        "#adminNavBtn",
        "#langSelect",
        "#bgSwitchBtn",
        "#chatBgAdminBtn"
      ];
      const report = selectors.map((sel) => {
        const el = document.querySelector(sel);
        const visible = el ? window.getComputedStyle(el).display !== "none" : false;
        return {
          selector: sel,
          exists: Boolean(el),
          visible,
          disabled: el ? Boolean(el.disabled) : true
        };
      });

      const modals = Array.from(document.querySelectorAll(".modal-overlay")).map((m) => {
        const hasClose = Boolean(m.querySelector(".close-btn, [data-close]"));
        return { id: m.id || "(no-id)", hasClose };
      });

      console.table(report);
      console.table(modals);
      return { report, modals };
    };
  });
})();
