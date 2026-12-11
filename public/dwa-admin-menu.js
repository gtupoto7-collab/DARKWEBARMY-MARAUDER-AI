(function () {
  const STORAGE_KEY = "dwa_full_admin_config_v1";
  const STATE_API = "/api/state";

  const DEFAULT_CONFIG = {
    menuItems: [],
    payoutText: "",
    donationAddress: "",
    homeBannerText: "",
    marketplaceTitle: "MARKETPLACE",
    sectionsVisibility: {
      banners: true,
      menuBar: true,
      payoutBar: true
    }
  };

  function esc(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function findMenuButtons() {
    const knownLabels = [
      "LOGIN",
      "REGISTRATION",
      "FREE",
      "MARAUDER-AI",
      "MARKETPLACE",
      "FORUM",
      "АБОНАМЕНТИ & ПЛАЩАНИЯ",
      "ADMIN PANEL"
    ];

    const candidates = Array.from(
      document.querySelectorAll("nav a, nav button, header a, header button, .nav a, .nav button, .menu a, .menu button, a, button")
    );

    const matched = [];
    const seen = new Set();

    candidates.forEach((el) => {
      if (el.closest("#dwa-admin-master-wrap")) return;
      if (el.closest("#dwa-full-controls-root")) return;
      if (el.closest("#dwa-home-media-feed")) return;
      if (el.offsetParent === null && !el.dataset.dwaManaged) return;

      const text = (el.textContent || "").trim();
      const upper = text.toUpperCase();
      const isMenuMatch = knownLabels.some((lbl) => upper === lbl || upper.includes(lbl));

      if (isMenuMatch || el.dataset.dwaMenuItem === "1") {
        const rect = el.getBoundingClientRect();
        // Izbyagvame golqmite konteyneri; vzimame realnite butoni/linkove
        if (rect.height > 0 && rect.height < 90 && rect.width < 420 && !seen.has(el)) {
          seen.add(el);
          matched.push(el);
        }
      }
    });

    return matched;
  }

  function buildInitialMenuConfig(buttons) {
    return buttons.map((el, idx) => {
      const id = el.dataset.dwaMenuId || `menu-btn-${idx}`;
      el.dataset.dwaMenuId = id;
      return {
        id,
        label: (el.textContent || "").trim(),
        href: el.getAttribute("href") || "",
        target: el.getAttribute("target") || "_self",
        visible: !el.classList.contains("dwa-menu-hidden"),
        actionType: "default" // default | link | scroll-admin | scroll-mp | custom-alert
      };
    });
  }

  function applyMenuConfig(cfg) {
    const buttons = findMenuButtons();
    const map = new Map((cfg.menuItems || []).map((item) => [item.id, item]));

    buttons.forEach((el, idx) => {
      const id = el.dataset.dwaMenuId || `menu-btn-${idx}`;
      el.dataset.dwaMenuId = id;
      const item = map.get(id);
      if (!item) return;

      if (item.label && el.textContent.trim() !== item.label) {
        const iconMatch = el.textContent.trim().match(/^[^\w\sА-Яа-я]+\s*/);
        if (iconMatch && !item.label.startsWith(iconMatch[0].trim())) {
          el.textContent = item.label;
        } else {
          el.textContent = item.label;
        }
      }

      if (item.href && el.tagName === "A") {
        el.setAttribute("href", item.href);
        el.setAttribute("target", item.target || "_self");
      }

      if (item.visible === false) {
        el.classList.add("dwa-menu-hidden");
      } else {
        el.classList.remove("dwa-menu-hidden");
      }
    });

    // Dobaveni ot admina novi butoni v menyuto
    const customContainerId = "dwa-custom-menu-buttons";
    let customWrap = document.getElementById(customContainerId);
    const extraItems = (cfg.menuItems || []).filter((i) => i.isCustom);

    if (extraItems.length) {
      if (!customWrap && buttons.length) {
        customWrap = document.createElement("span");
        customWrap.id = customContainerId;
        customWrap.style.display = "inline-flex";
        customWrap.style.gap = "8px";
        customWrap.style.flexWrap = "wrap";
        customWrap.style.alignItems = "center";
        buttons[buttons.length - 1].parentNode.insertBefore(customWrap, buttons[buttons.length - 1].nextSibling);
      }
      if (customWrap) {
        customWrap.innerHTML = extraItems
          .filter((i) => i.visible !== false)
          .map(
            (i) =>
              `<a href="${esc(i.href || "#")}" target="${esc(i.target || "_self")}" data-dwa-custom-id="${esc(
                i.id
              )}" style="padding:8px 14px;border-radius:8px;background:linear-gradient(135deg,#ff1744,#9333ea);color:#fff;text-decoration:none;font-weight:800;font-size:12px;">${esc(
                i.label || "NEW BTN"
              )}</a>`
          )
          .join("");
      }
    } else if (customWrap) {
      customWrap.innerHTML = "";
    }

    // Upravlenie na AUTO-PAYOUT i DARENIE ako prisustvat na stranicata
    const allNodes = Array.from(document.querySelectorAll("div, span, p, button, a"));
    allNodes.forEach((node) => {
      if (node.closest("#dwa-admin-master-wrap")) return;
      const t = (node.textContent || "").trim();
      if (cfg.payoutText && t.includes("AUTO-PAYOUT") && node.children.length === 0) {
        node.textContent = cfg.payoutText;
      }
      if (cfg.donationAddress && t.includes("DARENIE") && node.children.length === 0) {
        node.textContent = `DARENIE (${cfg.donationAddress})`;
      }
    });
  }

  function renderAdminUI(config, saveCallback) {
    if (document.getElementById("dwa-admin-master-wrap")) return;

    const wrap = document.createElement("div");
    wrap.id = "dwa-admin-master-wrap";
    wrap.className = "dwa-admin-master-wrap";
    wrap.innerHTML = `
      <div class="dwa-divider-line">ADMIN - PANEL FULL OPCION KONTROL</div>
      <section class="dwa-admin-panel">
        <div class="dwa-admin-header">
          <h2 class="dwa-admin-title">👑 ADMIN PANEL — FULL OPCION KONTROL (MENYU, OPTSII, MARKETPLACE, GLAVNA)</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="dwa-save-all-btn" class="dwa-action-btn">💾 ZAPAZI VSICHKI OPTSII</button>
            <button type="button" id="dwa-add-menu-btn" class="dwa-action-btn">➕ NOV BUTON V MENYUTO</button>
            <button type="button" id="dwa-reset-cfg-btn" class="dwa-action-btn danger">↺ RESET</button>
          </div>
        </div>

        <div class="dwa-tabs">
          <button type="button" class="dwa-tab-btn active" data-tab="menu">🍔 BUTONI V MENYUTO</button>
          <button type="button" class="dwa-tab-btn" data-tab="globals">⚙ PAYOUT, DARENIE I OPTSII</button>
          <button type="button" class="dwa-tab-btn" data-tab="json">📦 EKSPORT / IMPORT JSON</button>
        </div>

        <div id="dwa-tab-menu" class="dwa-tab-pane active">
          <div id="dwa-menu-editor-list" class="dwa-menu-rows"></div>
        </div>

        <div id="dwa-tab-globals" class="dwa-tab-pane">
          <div class="dwa-form-grid">
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:800;font-size:12px;">AUTO-PAYOUT TEKST / ADRES</label>
              <input id="dwa-cfg-payout" type="text" value="${esc(config.payoutText)}" placeholder="DARKWEBARMY • AUTO-PAYOUT: ..." />
            </div>
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:800;font-size:12px;">DARENIE ADRES / KOD</label>
              <input id="dwa-cfg-donation" type="text" value="${esc(config.donationAddress)}" placeholder="BWG4AH3MMH8T6" />
            </div>
            <div class="dwa-full-col">
              <label style="display:block;margin-bottom:6px;font-weight:800;font-size:12px;">MARKETPLACE ZAGLAVIE</label>
              <input id="dwa-cfg-mp-title" type="text" value="${esc(config.marketplaceTitle)}" placeholder="MARKETPLACE" />
            </div>
          </div>
        </div>

        <div id="dwa-tab-json" class="dwa-tab-pane">
          <textarea id="dwa-cfg-json-area" rows="8" style="width:100%;box-sizing:border-box;background:#06030b;color:#a5f3fc;border:1px solid rgba(255,23,68,0.5);border-radius:8px;padding:10px;font-family:monospace;"></textarea>
          <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;">
            <button type="button" id="dwa-import-json-btn" class="dwa-action-btn">📥 PRILOJI JSON KONFIGURATSIYA</button>
            <button type="button" id="dwa-download-json-btn" class="dwa-action-btn">⬇ SVALI JSON FAIL</button>
          </div>
        </div>

        <div id="dwa-admin-feedback" style="margin-top:12px;font-size:13px;color:#86efac;"></div>
      </section>
    `;

    document.body.appendChild(wrap);

    const listEl = document.getElementById("dwa-menu-editor-list");
    const feedbackEl = document.getElementById("dwa-admin-feedback");
    const jsonArea = document.getElementById("dwa-cfg-json-area");

    function paintMenuRows() {
      listEl.innerHTML = (config.menuItems || [])
        .map(
          (item, idx) => `
          <div class="dwa-menu-row" data-row-idx="${idx}">
            <input type="text" class="dwa-m-label" value="${esc(item.label)}" placeholder="Tekst na buton" />
            <input type="text" class="dwa-m-href" value="${esc(item.href)}" placeholder="URL / #sektsiya" />
            <select class="dwa-m-target">
              <option value="_self" ${item.target === "_self" ? "selected" : ""}>Sushchiya prozorets (_self)</option>
              <option value="_blank" ${item.target === "_blank" ? "selected" : ""}>Nov tab (_blank)</option>
            </select>
            <label class="dwa-toggle-label">
              <input type="checkbox" class="dwa-m-vis" ${item.visible !== false ? "checked" : ""} />
              VIDIM
            </label>
            <button type="button" class="dwa-action-btn danger dwa-m-remove">✖</button>
          </div>
        `
        )
        .join("");

      if (jsonArea) {
        jsonArea.value = JSON.stringify(config, null, 2);
      }
    }

    function collectFromUI() {
      const rows = Array.from(listEl.querySelectorAll(".dwa-menu-row"));
      config.menuItems = rows.map((row, idx) => {
        const existing = config.menuItems[idx] || {};
        return {
          ...existing,
          id: existing.id || `menu-btn-${idx}`,
          label: row.querySelector(".dwa-m-label").value.trim() || existing.label || "BTN",
          href: row.querySelector(".dwa-m-href").value.trim(),
          target: row.querySelector(".dwa-m-target").value,
          visible: row.querySelector(".dwa-m-vis").checked
        };
      });

      config.payoutText = document.getElementById("dwa-cfg-payout").value.trim();
      config.donationAddress = document.getElementById("dwa-cfg-donation").value.trim();
      config.marketplaceTitle = document.getElementById("dwa-cfg-mp-title").value.trim() || "MARKETPLACE";
    }

    wrap.querySelectorAll(".dwa-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        wrap.querySelectorAll(".dwa-tab-btn").forEach((b) => b.classList.remove("active"));
        wrap.querySelectorAll(".dwa-tab-pane").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(`dwa-tab-${btn.dataset.tab}`)?.classList.add("active");
        if (jsonArea) jsonArea.value = JSON.stringify(config, null, 2);
      });
    });

    document.getElementById("dwa-add-menu-btn").addEventListener("click", () => {
      collectFromUI();
      config.menuItems.push({
        id: `custom-btn-${Date.now()}`,
        label: "NOV BUTON",
        href: "#dwa-upload-studio",
        target: "_self",
        visible: true,
        isCustom: true
      });
      paintMenuRows();
    });

    listEl.addEventListener("click", (e) => {
      const rem = e.target.closest(".dwa-m-remove");
      if (!rem) return;
      collectFromUI();
      const idx = Number(rem.closest(".dwa-menu-row").dataset.rowIdx);
      config.menuItems.splice(idx, 1);
      paintMenuRows();
    });

    document.getElementById("dwa-save-all-btn").addEventListener("click", async () => {
      collectFromUI();
      applyMenuConfig(config);
      await saveCallback(config);
      paintMenuRows();
      feedbackEl.textContent = `Zapazeno i prilojeno nad menyuto i optsii v ${new Date().toLocaleTimeString("bg-BG")}.`;
    });

    document.getElementById("dwa-import-json-btn").addEventListener("click", async () => {
      try {
        const parsed = JSON.parse(jsonArea.value);
        config = { ...DEFAULT_CONFIG, ...parsed };
        applyMenuConfig(config);
        await saveCallback(config);
        paintMenuRows();
        feedbackEl.textContent = "JSON konfiguratsiyata e prilojena uspeshno.";
      } catch (err) {
        feedbackEl.textContent = `Greshka v JSON: ${err.message}`;
      }
    });

    document.getElementById("dwa-download-json-btn").addEventListener("click", () => {
      collectFromUI();
      const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "admin-full-options.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("dwa-reset-cfg-btn").addEventListener("click", async () => {
      localStorage.removeItem(STORAGE_KEY);
      config = {
        ...DEFAULT_CONFIG,
        menuItems: buildInitialMenuConfig(findMenuButtons())
      };
      applyMenuConfig(config);
      await saveCallback(config);
      paintMenuRows();
      feedbackEl.textContent = "Vurnati sa nachalnite nastroyki na menyuto.";
    });

    paintMenuRows();
  }

  async function boot() {
    const buttons = findMenuButtons();
    let cfg = { ...DEFAULT_CONFIG, menuItems: buildInitialMenuConfig(buttons) };

    const localSaved = localStorage.getItem(STORAGE_KEY);
    if (localSaved) {
      try {
        cfg = { ...cfg, ...JSON.parse(localSaved) };
      } catch (_) {}
    }

    try {
      const r = await fetch(STATE_API);
      if (r.ok) {
        const remote = await r.json();
        if (remote && remote.adminMenuConfig) {
          cfg = { ...cfg, ...remote.adminMenuConfig };
        }
      }
    } catch (_) {}

    applyMenuConfig(cfg);

    const persist = async (nextCfg) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCfg));
      try {
        await fetch(STATE_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminMenuConfig: nextCfg })
        });
      } catch (_) {}
    };

    renderAdminUI(cfg, persist);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
