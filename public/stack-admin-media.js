(function () {
  const STORAGE_KEY = "dwa_admin_media_items_v1";

  const BASE_VIDEOS = [
    { id: "v11", title: "DARKWEBARMY — VIDEO 11", tag: "11.MP4", src: "/videos/11.mp4" },
    { id: "v22", title: "DARKWEBARMY — VIDEO 22", tag: "22.MP4", src: "/videos/22.mp4" },
    { id: "v33", title: "DARKWEBARMY — VIDEO 33", tag: "33.MP4", src: "/videos/33.mp4" },
    { id: "v44", title: "DARKWEBARMY — VIDEO 4", tag: "GEMINI VIDEO", src: "/videos/gemini_generated_video_e1e423ea.mp4" }
  ];

  function esc(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve("");
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function findAdminPanelContainer() {
    const els = Array.from(document.querySelectorAll("section, div, aside, form"));
    for (const el of els) {
      if (el.id === "dwa-stacked-videos-wrap" || el.id === "dwa-admin-only-uploader") continue;
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("ADMIN PANEL") && txt.includes("OTKLYUCHI")) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 120) return el;
      }
    }
    for (const el of els) {
      if (el.id === "dwa-stacked-videos-wrap" || el.id === "dwa-admin-only-uploader") continue;
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("ADMIN PANEL")) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 140 && rect.width > 300) return el;
      }
    }
    return null;
  }

  function moveUploadControlsToAdminOnly(adminEl) {
    // Skrivame blokovete za kachvane na video / obqvi izvun ADMIN PANEL
    const allBlocks = Array.from(document.querySelectorAll("div, section, form"));
    allBlocks.forEach((el) => {
      if (el.id === "dwa-stacked-videos-wrap" || el.id === "dwa-admin-only-uploader") return;
      if (adminEl && adminEl.contains(el)) return;
      if (el.contains(adminEl)) return;

      const txt = (el.textContent || "").toUpperCase();
      const hasVideoUpload = txt.includes("KACHI / PREGLEDAI VIDEO") || txt.includes("VARNAT URL OT /API/UPLOAD-VIDEO");
      const hasJsonUpload = txt.includes("EKSPORTIRAY OBYAVI (JSON)") || txt.includes("IMPORTIRAY OBYAVI (JSON)");

      if ((hasVideoUpload || hasJsonUpload) && el.children.length > 0 && el.children.length <= 12) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 40 && rect.height < 520) {
          el.classList.add("dwa-hide-outside-admin");
        }
      }
    });

    if (!adminEl || document.getElementById("dwa-admin-only-uploader")) return;

    const uploader = document.createElement("div");
    uploader.id = "dwa-admin-only-uploader";
    uploader.innerHTML = `
      <div class="dwa-stack-divider">ADMIN PANEL — KACHVANE NA VIDEO I SNIMKI</div>
      <form id="dwa-admin-media-form" class="dwa-admin-up-grid">
        <div>
          <label style="display:block;font-size:12px;font-weight:800;margin-bottom:5px;">TIP MEDIYA</label>
          <select id="dwa-adm-kind">
            <option value="video">VIDEO</option>
            <option value="image">SNIMKA</option>
          </select>
        </div>
        <div>
          <label style="display:block;font-size:12px;font-weight:800;margin-bottom:5px;">ZAGLAVIE / ETIKET</label>
          <input id="dwa-adm-title" type="text" placeholder="napr. VIDEO 55 ili SNIMKA" required />
        </div>
        <div>
          <label style="display:block;font-size:12px;font-weight:800;margin-bottom:5px;">FAIL OT USTROYSTVOTO</label>
          <input id="dwa-adm-file" type="file" accept="video/*,image/*" />
        </div>
        <div>
          <label style="display:block;font-size:12px;font-weight:800;margin-bottom:5px;">ILI DIREKTEN URL (/videos/... ili https://...)</label>
          <input id="dwa-adm-url" type="text" placeholder="/videos/11.mp4 ili https://..." />
        </div>
        <div class="dwa-admin-up-full">
          <button type="submit" class="dwa-admin-up-btn">➕ DOBAVI V ADMIN PANEL</button>
        </div>
      </form>
      <div id="dwa-adm-msg" style="margin-top:8px;font-size:12px;color:#86efac;"></div>
    `;

    adminEl.appendChild(uploader);

    document.getElementById("dwa-admin-media-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const kind = document.getElementById("dwa-adm-kind").value;
      const title = document.getElementById("dwa-adm-title").value.trim();
      const file = document.getElementById("dwa-adm-file").files[0];
      const urlInput = document.getElementById("dwa-adm-url").value.trim();
      const src = file ? await toDataUrl(file) : urlInput;

      if (!src) {
        document.getElementById("dwa-adm-msg").textContent = "Izberi fail ili vuvedi URL.";
        return;
      }

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      saved.unshift({ id: `m-${Date.now()}`, kind, title, src });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

      e.target.reset();
      document.getElementById("dwa-adm-msg").textContent = `Dobaveno (${kind}): ${title}`;
      renderStackedMedia();
    });
  }

  function renderStackedMedia() {
    const customItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const customVideos = customItems
      .filter((x) => x.kind === "video")
      .map((x) => ({ id: x.id, title: x.title, tag: "ADMIN VIDEO", src: x.src }));
    const customImages = customItems.filter((x) => x.kind === "image");

    const allVideos = [...BASE_VIDEOS, ...customVideos];

    let wrap = document.getElementById("dwa-stacked-videos-wrap");
    if (!wrap) {
      wrap = document.createElement("section");
      wrap.id = "dwa-stacked-videos-wrap";
    }

    const videosHtml = allVideos
      .map(
        (v, index) => `
        ${index > 0 ? `<div class="dwa-stack-divider">/// NEXT STREAM #${index + 1} ///</div>` : ""}
        <article class="dwa-stack-video-card">
          <video src="${esc(v.src)}" controls playsinline preload="metadata"></video>
          <div class="dwa-stack-video-bar">
            <span>${esc(v.title)}</span>
            <span>${esc(v.tag)}</span>
          </div>
        </article>
      `
      )
      .join("");

    const imagesHtml = customImages.length
      ? `
        <div class="dwa-stack-divider">/// KACHENI SNIMKI OT ADMIN PANEL ///</div>
        <div class="dwa-stack-column">
          ${customImages
            .map(
              (img) => `
              <article class="dwa-stack-video-card">
                <img src="${esc(img.src)}" alt="${esc(img.title)}" style="width:100%;max-height:460px;object-fit:contain;display:block;background:#040208;" />
                <div class="dwa-stack-video-bar">
                  <span>${esc(img.title)}</span>
                  <span>ADMIN PHOTO</span>
                </div>
              </article>
            `
            )
            .join("")}
        </div>
      `
      : "";

    wrap.innerHTML = `
      <div class="dwa-stack-divider">/// VIDEATA EDNO POD DRUGO (11 • 22 • 33 • 4) ///</div>
      <div class="dwa-stack-column">${videosHtml}</div>
      ${imagesHtml}
    `;

    // Postavyame vertikalnata video kolona v glavnata oblast / pod menyuto
    const belowMenu =
      document.getElementById("dwa-below-menu-bg") ||
      document.getElementById("dwa-under-banner-bg") ||
      document.body;

    if (!wrap.parentNode) {
      belowMenu.appendChild(wrap);
    }

    const adminEl = findAdminPanelContainer();
    moveUploadControlsToAdminOnly(adminEl);
  }

  function boot() {
    renderStackedMedia();
    const obs = new MutationObserver(() => {
      const adminEl = findAdminPanelContainer();
      if (adminEl && !document.getElementById("dwa-admin-only-uploader")) {
        moveUploadControlsToAdminOnly(adminEl);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
