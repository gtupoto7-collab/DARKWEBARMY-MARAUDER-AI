(function () {
  const API_URL = "/api/products";

  function toDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve("");
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function esc(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Добавя брутални разделители между съществуващи видео елементи на страницата
  function injectBrutalVideoDividers() {
    const videos = Array.from(document.querySelectorAll("video"));
    videos.forEach((vid, idx) => {
      if (idx === 0) return;
      if (vid.previousElementSibling && vid.previousElementSibling.classList.contains("dwa-video-gap")) {
        return;
      }
      const sep = document.createElement("div");
      sep.className = "dwa-video-gap";
      sep.textContent = `/// BRUTAL STREAM DIVIDER #${idx} // DARKWEBARMY FEED ///`;
      vid.parentNode.insertBefore(sep, vid);
    });
  }

  function mountUI() {
    if (document.getElementById("dwa-upgrade-root")) return;

    const root = document.createElement("div");
    root.id = "dwa-upgrade-root";
    root.className = "dwa-hub-container";
    root.innerHTML = `
      <div class="dwa-brutal-separator">ADMIN CONTROL // UPLOAD & DELETE</div>

      <section id="dwa-admin-section" class="dwa-box">
        <h2 class="dwa-box-title">
          <span>👑 ADMIN PANEL — ДОБАВЯНЕ И ИЗТРИВАНЕ НА ПРОДУКТИ</span>
          <span id="dwa-total-badge" class="dwa-code-pill">0 ПРОДУКТА</span>
        </h2>

        <form id="dwa-product-form" class="dwa-form">
          <div>
            <label for="dwa-code">КОД НА ПРОДУКТА</label>
            <input id="dwa-code" type="text" placeholder="напр. PROD-101" required />
          </div>
          <div>
            <label for="dwa-title">ЗАГЛАВИЕ / ЦЕНА</label>
            <input id="dwa-title" type="text" placeholder="напр. MARAUDER AI PRO — 50 EUR" required />
          </div>
          <div class="dwa-full">
            <label for="dwa-desc">ОПИСАНИЕ</label>
            <textarea id="dwa-desc" rows="3" placeholder="Пълно описание на продукта..." required></textarea>
          </div>
          <div>
            <label for="dwa-img-file">СНИМКА ОТ УСТРОЙСТВОТО</label>
            <input id="dwa-img-file" type="file" accept="image/*" />
          </div>
          <div>
            <label for="dwa-img-url">ИЛИ ЛИНК КЪМ СНИМКА</label>
            <input id="dwa-img-url" type="url" placeholder="https://..." />
          </div>
          <div>
            <label for="dwa-vid-file">ВИДЕО ОТ УСТРОЙСТВОТО</label>
            <input id="dwa-vid-file" type="file" accept="video/*" />
          </div>
          <div>
            <label for="dwa-vid-url">ИЛИ ЛИНК КЪМ ВИДЕО (MP4/WEBM)</label>
            <input id="dwa-vid-url" type="url" placeholder="https://..." />
          </div>
          <div class="dwa-full">
            <button type="submit" class="dwa-submit-btn">⚡ ЗАПАЗИ И ПУБЛИКУВАЙ ЗА ВСИЧКИ</button>
          </div>
        </form>
      </section>

      <div class="dwa-brutal-separator">LIVE MARKETPLACE // REAL PHOTOS & VIDEOS</div>

      <section id="dwa-marketplace-section" class="dwa-box">
        <h2 class="dwa-box-title">
          <span>🛒 MARKETPLACE — ВСИЧКИ ЗАПАЗЕНИ ПРОДУКТИ</span>
        </h2>
        <div id="dwa-products-grid" class="dwa-products-grid"></div>
      </section>
    `;

    document.body.appendChild(root);

    const form = document.getElementById("dwa-product-form");
    const grid = document.getElementById("dwa-products-grid");
    const badge = document.getElementById("dwa-total-badge");

    function render(items) {
      badge.textContent = `${items.length} ПРОДУКТА`;
      if (!items.length) {
        grid.innerHTML = `<p class="dwa-product-desc">Няма публикувани продукти все още.</p>`;
        injectBrutalVideoDividers();
        return;
      }

      grid.innerHTML = items
        .map((p) => {
          const imgPart = p.image
            ? `<img class="dwa-real-img" src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />`
            : "";
          const vidSeparator = p.image && p.video
            ? `<div class="dwa-video-gap">/// PHOTO TO VIDEO BRUTAL CUT ///</div>`
            : "";
          const vidPart = p.video
            ? `<video class="dwa-real-video" src="${esc(p.video)}" controls playsinline preload="metadata"></video>`
            : "";

          return `
            <article class="dwa-product-card">
              ${imgPart}
              ${vidSeparator}
              ${vidPart}
              <div class="dwa-product-body">
                <span class="dwa-code-pill">КОД: ${esc(p.code)}</span>
                <h3 class="dwa-product-title">${esc(p.title)}</h3>
                <p class="dwa-product-desc">${esc(p.description)}</p>
                <button type="button" class="dwa-del-btn" data-id="${esc(p.id)}">🗑 ИЗТРИЙ</button>
              </div>
            </article>
          `;
        })
        .join("");

      injectBrutalVideoDividers();
    }

    async function fetchAll() {
      try {
        const r = await fetch(API_URL);
        if (r.ok) {
          const data = await r.json();
          render(Array.isArray(data) ? data : data.products || []);
          return;
        }
      } catch (_) {}
      const fallback = JSON.parse(localStorage.getItem("dwa_saved_products") || "[]");
      render(fallback);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = document.getElementById("dwa-code").value.trim();
      const title = document.getElementById("dwa-title").value.trim();
      const description = document.getElementById("dwa-desc").value.trim();
      const imgFile = document.getElementById("dwa-img-file").files[0];
      const imgUrl = document.getElementById("dwa-img-url").value.trim();
      const vidFile = document.getElementById("dwa-vid-file").files[0];
      const vidUrl = document.getElementById("dwa-vid-url").value.trim();

      const payload = {
        code,
        title,
        description,
        image: imgFile ? await toDataUrl(imgFile) : imgUrl,
        video: vidFile ? await toDataUrl(vidFile) : vidUrl
      };

      try {
        const r = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (r.ok) {
          form.reset();
          await fetchAll();
          return;
        }
      } catch (_) {}

      const fallback = JSON.parse(localStorage.getItem("dwa_saved_products") || "[]");
      fallback.unshift({ ...payload, id: String(Date.now()) });
      localStorage.setItem("dwa_saved_products", JSON.stringify(fallback));
      form.reset();
      render(fallback);
    });

    grid.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");

      try {
        const r = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
        if (r.ok) {
          await fetchAll();
          return;
        }
      } catch (_) {}

      const fallback = JSON.parse(localStorage.getItem("dwa_saved_products") || "[]").filter(
        (x) => String(x.id) !== String(id)
      );
      localStorage.setItem("dwa_saved_products", JSON.stringify(fallback));
      render(fallback);
    });

    // Свързване на горните бутони MARKETPLACE и ADMIN PANEL към съответните секции
    document.addEventListener("click", (e) => {
      const txt = (e.target.textContent || "").trim().toUpperCase();
      if (txt.includes("ADMIN PANEL")) {
        document.getElementById("dwa-admin-section")?.scrollIntoView({ behavior: "smooth" });
      } else if (txt.includes("MARKETPLACE")) {
        document.getElementById("dwa-marketplace-section")?.scrollIntoView({ behavior: "smooth" });
      }
    });

    injectBrutalVideoDividers();
    fetchAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();
