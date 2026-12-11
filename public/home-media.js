(function () {
  const STORAGE_KEY = "dwa_home_under_menu_items_v1";
  const STATE_API = "/api/state";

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
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Namira mqstoto tochno pod gornite 2 lenti i pod menyuto / AUTO-PAYOUT lentata
  function findAnchorAfterMenu() {
    const candidates = Array.from(document.querySelectorAll("div, section, nav, header"));
    let bestAnchor = null;

    for (const el of candidates) {
      if (el.id === "dwa-under-menu-media" || el.closest("#dwa-under-menu-media")) continue;
      const txt = (el.textContent || "").toUpperCase();
      const hasMenu = txt.includes("ADMIN PANEL") && txt.includes("MARKETPLACE");
      const hasPayout = txt.includes("AUTO-PAYOUT") || txt.includes("DARENIE");

      if (hasMenu || hasPayout) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 20 && rect.height < 260 && rect.width > 300) {
          bestAnchor = el;
        }
      }
    }

    return bestAnchor;
  }

  function buildSection(items) {
    let wrap = document.getElementById("dwa-under-menu-media");
    if (!wrap) {
      wrap = document.createElement("section");
      wrap.id = "dwa-under-menu-media";
    }

    const cardsHtml = items
      .map((it, idx) => {
        const imgTag = it.image
          ? `<img src="${esc(it.image)}" alt="${esc(it.title || "Snimka")}" loading="lazy" />`
          : "";
        const dividerTag =
          it.image && it.video
            ? `<div class="dwa-brutal-bar">/// SNAP -> VIDEO ///</div>`
            : "";
        const vidTag = it.video
          ? `<video src="${esc(it.video)}" controls playsinline preload="metadata"></video>`
          : "";

        return `
          <article class="dwa-media-slot">
            ${imgTag}
            ${dividerTag}
            ${vidTag}
            <div class="dwa-media-slot-body">
              <h3 class="dwa-media-slot-title">${esc(it.title || `MEDIA SLOT #${idx + 1}`)}</h3>
              <p class="dwa-media-slot-desc">${esc(it.description || "")}</p>
            </div>
          </article>
        `;
      })
      .join("");

    wrap.innerHTML = `
      <div class="dwa-brutal-bar">DARKWEBARMY — VIDEO & SNIMKI POD MENUTO</div>
      <div id="dwa-under-menu-grid" class="dwa-under-menu-grid">${cardsHtml}</div>
      <div class="dwa-brutal-bar">BURZO KACHVANE NA SNIMKA / VIDEO ZA GLAVNATA</div>
      <div class="dwa-quick-bar">
        <form id="dwa-under-menu-form" class="dwa-quick-form">
          <input id="dwa-um-title" type="text" placeholder="Zaglavie (napr. MARAUDER AI DEMO)" required />
          <input id="dwa-um-desc" type="text" placeholder="Kratko opisanie" />
          <div>
            <label style="display:block;font-size:11px;margin-bottom:4px;color:#e9d5ff;">SNIMKA (fail ili URL)</label>
            <input id="dwa-um-img-file" type="file" accept="image/*" />
            <input id="dwa-um-img-url" type="url" placeholder="https://... (snimka)" style="margin-top:6px;" />
          </div>
          <div>
            <label style="display:block;font-size:11px;margin-bottom:4px;color:#e9d5ff;">VIDEO (mp4/webm fail ili URL)</label>
            <input id="dwa-um-vid-file" type="file" accept="video/*" />
            <input id="dwa-um-vid-url" type="url" placeholder="https://... (video)" style="margin-top:6px;" />
          </div>
          <div class="dwa-quick-full">
            <button type="submit" class="dwa-quick-btn">▶ DOBAVI POD MENUTO</button>
          </div>
        </form>
      </div>
    `;

    const anchor = findAnchorAfterMenu();
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    } else if (!wrap.parentNode) {
      document.body.prepend(wrap);
    }

    const form = document.getElementById("dwa-under-menu-form");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "1";
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("dwa-um-title").value.trim();
        const description = document.getElementById("dwa-um-desc").value.trim();
        const imgFile = document.getElementById("dwa-um-img-file").files[0];
        const imgUrl = document.getElementById("dwa-um-img-url").value.trim();
        const vidFile = document.getElementById("dwa-um-vid-file").files[0];
        const vidUrl = document.getElementById("dwa-um-vid-url").value.trim();

        const image = imgFile ? await toDataUrl(imgFile) : imgUrl;
        const video = vidFile ? await toDataUrl(vidFile) : vidUrl;

        const next = [{ title, description, image, video }, ...items];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        try {
          await fetch(STATE_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ underMenuMedia: next })
          });
        } catch (_) {}

        form.reset();
        buildSection(next);
      });
    }
  }

  async function run() {
    let items = [];
    try {
      const local = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(local)) items = local;
    } catch (_) {}

    try {
      const r = await fetch(STATE_API);
      if (r.ok) {
        const d = await r.json();
        if (Array.isArray(d.underMenuMedia) && d.underMenuMedia.length) {
          items = d.underMenuMedia;
        }
      }
    } catch (_) {}

    buildSection(items);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
