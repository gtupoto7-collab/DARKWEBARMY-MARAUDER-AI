(function () {
  const STATE_API = "/api/state";
  const PROD_API = "/api/products";

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve({ dataUrl: "", name: "", mime: "" });
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          dataUrl: reader.result,
          name: file.name,
          mime: file.type || "application/octet-stream"
        });
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function addVideoDividers() {
    const vids = Array.from(document.querySelectorAll("video"));
    vids.forEach((v, i) => {
      if (i === 0) return;
      if (v.previousElementSibling && v.previousElementSibling.classList.contains("dwa-divider-line")) {
        return;
      }
      const div = document.createElement("div");
      div.className = "dwa-divider-line";
      div.textContent = `/// STREAM DIVIDER #${i} ///`;
      v.parentNode.insertBefore(div, v);
    });
  }

  function renderHomeMedia(homeMedia) {
    let box = document.getElementById("dwa-home-media-feed");
    if (!box) {
      box = document.createElement("section");
      box.id = "dwa-home-media-feed";
      box.className = "dwa-panel-wrap";
      const anchor = document.getElementById("dwa-full-controls-root") || document.body.lastElementChild;
      document.body.insertBefore(box, anchor);
    }

    if (!homeMedia || !homeMedia.length) {
      box.innerHTML = "";
      addVideoDividers();
      return;
    }

    box.innerHTML = `
      <div class="dwa-divider-line">GLAVNA STRANITSA — SNIMKI, VIDEA I FAILOVE</div>
      <div class="dwa-card-box">
        <div class="dwa-feed-grid">
          ${homeMedia
            .map((m) => {
              const imgHtml = m.image
                ? `<img class="dwa-item-img" src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy" />`
                : "";
              const vidSep =
                m.image && m.video
                  ? `<div class="dwa-divider-line">/// PHOTO -> VIDEO ///</div>`
                  : "";
              const vidHtml = m.video
                ? `<video class="dwa-item-video" src="${esc(m.video)}" controls playsinline preload="metadata"></video>`
                : "";
              const fileHtml = m.fileData
                ? `<a class="dwa-file-link" href="${esc(m.fileData)}" download="${esc(m.fileName || "file.bin")}">⬇ FAIL: ${esc(m.fileName || "Iztegli fail")}</a>`
                : m.fileUrl
                ? `<a class="dwa-file-link" href="${esc(m.fileUrl)}" target="_blank" rel="noopener">🔗 FAIL / LINK</a>`
                : "";

              return `
                <article class="dwa-item-card">
                  ${imgHtml}
                  ${vidSep}
                  ${vidHtml}
                  <div class="dwa-item-body">
                    <strong>${esc(m.title || "Bez zaglavie")}</strong>
                    <p style="margin:0;white-space:pre-line;color:#ddd6fe;">${esc(m.note || "")}</p>
                    ${fileHtml}
                    <button type="button" class="dwa-btn dwa-btn-danger" data-del-home="${esc(m.id)}">🗑 IZTRIY OT GLAVNATA</button>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    addVideoDividers();
  }

  function renderMarketplace(products) {
    const grid = document.getElementById("dwa-mp-grid");
    if (!grid) return;

    if (!products || !products.length) {
      grid.innerHTML = `<p style="color:#ddd6fe;">Nqma publikuvani produkti v Marketplace.</p>`;
      addVideoDividers();
      return;
    }

    grid.innerHTML = products
      .map((p) => {
        const imgHtml = p.image
          ? `<img class="dwa-item-img" src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />`
          : "";
        const vidSep =
          p.image && p.video
            ? `<div class="dwa-divider-line">/// DEMO VIDEO ///</div>`
            : "";
        const vidHtml = p.video
          ? `<video class="dwa-item-video" src="${esc(p.video)}" controls playsinline preload="metadata"></video>`
          : "";
        const fileHtml = p.fileData
          ? `<a class="dwa-file-link" href="${esc(p.fileData)}" download="${esc(p.fileName || "package.zip")}">⬇ PAKET / FAIL: ${esc(p.fileName || "Iztegli")}</a>`
          : p.fileUrl
          ? `<a class="dwa-file-link" href="${esc(p.fileUrl)}" target="_blank" rel="noopener">🔗 FAIL / LINK</a>`
          : "";

        return `
          <article class="dwa-item-card">
            ${imgHtml}
            ${vidSep}
            ${vidHtml}
            <div class="dwa-item-body">
              <span style="color:#ff758f;font-weight:900;font-size:12px;">KOD: ${esc(p.code)}</span>
              <h3 style="margin:0;color:#fff;">${esc(p.title)}</h3>
              <p style="margin:0;white-space:pre-line;color:#ddd6fe;">${esc(p.description)}</p>
              ${fileHtml}
              <button type="button" class="dwa-btn dwa-btn-danger" data-del-prod="${esc(p.id)}">🗑 IZTRIY PRODUKT</button>
            </div>
          </article>
        `;
      })
      .join("");

    addVideoDividers();
  }

  function init() {
    if (document.getElementById("dwa-full-controls-root")) return;

    const root = document.createElement("div");
    root.id = "dwa-full-controls-root";
    root.className = "dwa-panel-wrap";
    root.innerHTML = `
      <div class="dwa-divider-line">KACHVANE ZA GLAVNA STRANITSA I MARKETPLACE</div>

      <section id="dwa-upload-studio" class="dwa-card-box">
        <h2 style="margin:0 0 14px;color:#ff5c77;">⚡ KACHVANE: SNIMKI, VIDEA I FAILOVE (GLAVNA STRANITSA / MARKETPLACE)</h2>

        <form id="dwa-full-form" class="dwa-grid-2">
          <div class="dwa-field">
            <label for="dwa-target">KUDE DA SE ZAPAZI</label>
            <select id="dwa-target">
              <option value="marketplace">MARKETPLACE (Produkt s kod, tsenai i failove)</option>
              <option value="home">GLAVNA STRANITSA (Snimki, videa i failove)</option>
            </select>
          </div>

          <div class="dwa-field">
            <label for="dwa-code">KOD NA PRODUKTA (za Marketplace)</label>
            <input id="dwa-code" type="text" placeholder="napr. DWA-01" />
          </div>

          <div class="dwa-field dwa-span-2">
            <label for="dwa-title">ZAGLAVIE / TSENA</label>
            <input id="dwa-title" type="text" placeholder="napr. MARAUDER AI — 50 EUR" required />
          </div>

          <div class="dwa-field dwa-span-2">
            <label for="dwa-desc">OPISANIE / BELLEJKA</label>
            <textarea id="dwa-desc" rows="3" placeholder="Opisanie, funktsii, usloviya..." required></textarea>
          </div>

          <div class="dwa-field">
            <label for="dwa-img-file">SNIMKA OT USTROYSTVOTO</label>
            <input id="dwa-img-file" type="file" accept="image/*" />
          </div>

          <div class="dwa-field">
            <label for="dwa-img-url">ILI LINK KUM SNIMKA</label>
            <input id="dwa-img-url" type="url" placeholder="https://..." />
          </div>

          <div class="dwa-field">
            <label for="dwa-vid-file">VIDEO OT USTROYSTVOTO</label>
            <input id="dwa-vid-file" type="file" accept="video/*" />
          </div>

          <div class="dwa-field">
            <label for="dwa-vid-url">ILI LINK KUM VIDEO (MP4/WEBM)</label>
            <input id="dwa-vid-url" type="url" placeholder="https://..." />
          </div>

          <div class="dwa-field">
            <label for="dwa-any-file">FAIL / ARHIV / DOKUMENT OT USTROYSTVOTO</label>
            <input id="dwa-any-file" type="file" />
          </div>

          <div class="dwa-field">
            <label for="dwa-any-url">ILI LINK KUM FAIL / ARHIV</label>
            <input id="dwa-any-url" type="url" placeholder="https://..." />
          </div>

          <div class="dwa-span-2 dwa-btn-row">
            <button type="submit" class="dwa-btn">💾 ZAPAZI I PUBLIKUVAY ZA VSICHKI</button>
            <button type="button" id="dwa-sync-btn" class="dwa-btn">🔄 SINHRONIZIRAY /api/state</button>
            <button type="button" id="dwa-export-btn" class="dwa-btn">📤 EKSPORTIRAY PULEN STATE JSON</button>
          </div>
        </form>
        <div id="dwa-status-msg" style="margin-top:10px;font-size:13px;color:#86efac;"></div>
      </section>

      <div class="dwa-divider-line">MARKETPLACE — VSICHKI PUBLIKUVANI PRODUKTI</div>

      <section id="dwa-mp-section" class="dwa-card-box">
        <div id="dwa-mp-grid" class="dwa-feed-grid"></div>
      </section>
    `;

    document.body.appendChild(root);

    const statusEl = document.getElementById("dwa-status-msg");
    let currentState = { homeMedia: [], products: [] };

    async function loadAll() {
      let products = [];
      let homeMedia = [];

      try {
        const pr = await fetch(PROD_API);
        if (pr.ok) {
          const pd = await pr.json();
          products = Array.isArray(pd) ? pd : pd.products || [];
        }
      } catch (_) {}

      try {
        const sr = await fetch(STATE_API);
        if (sr.ok) {
          const sd = await sr.json();
          if (Array.isArray(sd.homeMedia)) homeMedia = sd.homeMedia;
          if (!products.length && Array.isArray(sd.products)) products = sd.products;
        }
      } catch (_) {}

      if (!products.length) {
        products = JSON.parse(localStorage.getItem("dwa_local_products") || "[]");
      }
      if (!homeMedia.length) {
        homeMedia = JSON.parse(localStorage.getItem("dwa_local_home") || "[]");
      }

      currentState = { homeMedia, products };
      renderHomeMedia(currentState.homeMedia);
      renderMarketplace(currentState.products);
      addVideoDividers();
    }

    async function pushState() {
      try {
        await fetch(STATE_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(currentState)
        });
      } catch (_) {}
      localStorage.setItem("dwa_local_home", JSON.stringify(currentState.homeMedia));
      localStorage.setItem("dwa_local_products", JSON.stringify(currentState.products));
    }

    document.getElementById("dwa-full-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const target = document.getElementById("dwa-target").value;
      const code = document.getElementById("dwa-code").value.trim() || `DWA-${Date.now().toString().slice(-4)}`;
      const title = document.getElementById("dwa-title").value.trim();
      const description = document.getElementById("dwa-desc").value.trim();

      const imgFile = document.getElementById("dwa-img-file").files[0];
      const imgUrl = document.getElementById("dwa-img-url").value.trim();
      const vidFile = document.getElementById("dwa-vid-file").files[0];
      const vidUrl = document.getElementById("dwa-vid-url").value.trim();
      const anyFile = document.getElementById("dwa-any-file").files[0];
      const anyUrl = document.getElementById("dwa-any-url").value.trim();

      const imgObj = imgFile ? await readFileAsDataUrl(imgFile) : { dataUrl: imgUrl, name: "", mime: "" };
      const vidObj = vidFile ? await readFileAsDataUrl(vidFile) : { dataUrl: vidUrl, name: "", mime: "" };
      const fileObj = anyFile ? await readFileAsDataUrl(anyFile) : { dataUrl: anyUrl, name: anyUrl ? anyUrl.split("/").pop() : "", mime: "" };

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (target === "home") {
        const entry = {
          id,
          title,
          note: description,
          image: imgObj.dataUrl,
          video: vidObj.dataUrl,
          fileData: fileObj.dataUrl,
          fileName: fileObj.name,
          fileUrl: anyUrl
        };
        currentState.homeMedia.unshift(entry);
        await pushState();
        renderHomeMedia(currentState.homeMedia);
        statusEl.textContent = `Zapazeno v Glavnata stranitsa v ${new Date().toLocaleTimeString("bg-BG")}.`;
      } else {
        const prod = {
          id,
          code,
          title,
          description,
          image: imgObj.dataUrl,
          video: vidObj.dataUrl,
          fileData: fileObj.dataUrl,
          fileName: fileObj.name,
          fileUrl: anyUrl
        };
        try {
          const r = await fetch(PROD_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(prod)
          });
          if (r.ok) {
            const saved = await r.json();
            currentState.products.unshift(saved);
          } else {
            currentState.products.unshift(prod);
          }
        } catch (_) {
          currentState.products.unshift(prod);
        }
        await pushState();
        renderMarketplace(currentState.products);
        statusEl.textContent = `Publikuvano v Marketplace v ${new Date().toLocaleTimeString("bg-BG")}.`;
      }

      e.target.reset();
    });

    document.getElementById("dwa-sync-btn").addEventListener("click", async () => {
      await pushState();
      await loadAll();
      statusEl.textContent = `Sinhronizirano s /api/state v ${new Date().toLocaleTimeString("bg-BG")}.`;
    });

    document.getElementById("dwa-export-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(currentState, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "darkwebarny-full-state.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.addEventListener("click", async (e) => {
      const delProd = e.target.closest("[data-del-prod]");
      if (delProd) {
        const id = delProd.getAttribute("data-del-prod");
        try {
          await fetch(`${PROD_API}/${encodeURIComponent(id)}`, { method: "DELETE" });
        } catch (_) {}
        currentState.products = currentState.products.filter((x) => String(x.id) !== String(id));
        await pushState();
        renderMarketplace(currentState.products);
        return;
      }

      const delHome = e.target.closest("[data-del-home]");
      if (delHome) {
        const id = delHome.getAttribute("data-del-home");
        currentState.homeMedia = currentState.homeMedia.filter((x) => String(x.id) !== String(id));
        await pushState();
        renderHomeMedia(currentState.homeMedia);
        return;
      }

      const txt = (e.target.textContent || "").toUpperCase();
      if (txt.includes("MARKETPLACE")) {
        document.getElementById("dwa-mp-section")?.scrollIntoView({ behavior: "smooth" });
      } else if (txt.includes("ADMIN PANEL")) {
        document.getElementById("dwa-upload-studio")?.scrollIntoView({ behavior: "smooth" });
      }
    });

    loadAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
