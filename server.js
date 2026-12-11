const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const defaultDiskDir = path.join(__dirname, 'local-disk');
const DATA_DIR = process.env.DATA_DIR || defaultDiskDir;

fs.mkdirSync(DATA_DIR, { recursive: true });
app.use(express.json({ limit: '400mb' }));
app.use(express.static(__dirname));

function roomFile(roomId) {
  const safe = String(roomId || 'darkwebarmy-main').replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(DATA_DIR, `${safe}.json`);
}

function loadRoom(roomId) {
  const file = roomFile(roomId);
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) {
    return {};
  }
}

function saveRoom(roomId, obj) {
  fs.writeFileSync(roomFile(roomId), JSON.stringify(obj), 'utf8');
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, dataDir: DATA_DIR });
});

app.get('/api/state', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(loadRoom(req.query.roomId));
});

app.post('/api/state/:section', (req, res) => {
  const roomId = req.body?.roomId || req.query.roomId || 'darkwebarmy-main';
  const section = String(req.params.section || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const current = loadRoom(roomId);
  current[section] = { updatedAt: Date.now(), data: req.body?.data };
  saveRoom(roomId, current);
  res.json({ ok: true, savedTo: roomFile(roomId) });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`DARKWEBARMY server listening on port ${PORT}`);
  console.log(`Local disk storage path: ${DATA_DIR}`);
});

// --- Admin upload to DATA_DIR/uploads ---
(function () {
  const dwaFs = require("fs");
  const dwaPath = require("path");
  const dwaDataRoot = process.env.DATA_DIR || dwaPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const dwaUploadsDir = dwaPath.join(dwaDataRoot, "uploads");
  dwaFs.mkdirSync(dwaUploadsDir, { recursive: true });

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");
    app.post("/api/admin/upload", expressLib.json({ limit: "15mb" }), (req, res) => {
      try {
        const parsed = req.body || {};
        const dataUrl = parsed.dataUrl || "";
        const origName = dwaPath.basename(parsed.filename || "upload.png").replace(/[^a-zA-Z0-9._-]/g, "_");
        const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
        if (!match) return res.status(400).json({ ok: false, error: "Invalid image data" });
        const ext = match[1].toLowerCase().replace("jpeg", "jpg");
        const safeBase = origName.replace(/\.[a-zA-Z0-9]+$/, "");
        const finalName = `${Date.now()}_${safeBase}.${ext}`;
        const outPath = dwaPath.join(dwaUploadsDir, finalName);
        dwaFs.writeFileSync(outPath, Buffer.from(match[2], "base64"));
        return res.json({ ok: true, filename: finalName, url: `/uploads/${finalName}` });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });
    app.use("/uploads", expressLib.static(dwaUploadsDir));
  }
})();

// --- DWA ADMIN FULL UPLOAD SUITE START ---
(function () {
  const dwaFs = require("fs");
  const dwaPath = require("path");
  const dwaDataRoot = process.env.DATA_DIR || dwaPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const dwaUploadsDir = dwaPath.join(dwaDataRoot, "uploads");
  dwaFs.mkdirSync(dwaUploadsDir, { recursive: true });

  function sanitizeUploadName(name) {
    return dwaPath.basename(String(name || "")).replace(/[^a-zA-Z0-9._-]/g, "_");
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.post("/api/admin/upload", expressLib.json({ limit: "20mb" }), (req, res) => {
      try {
        const parsed = req.body || {};
        const dataUrl = String(parsed.dataUrl || "");
        const origName = sanitizeUploadName(parsed.filename || "upload.png") || "upload.png";
        const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
        if (!match) {
          return res.status(400).json({ ok: false, error: "Невалиден формат на снимка." });
        }
        const rawExt = match[1].toLowerCase();
        const ext = rawExt === "jpeg" ? "jpg" : rawExt.replace(/[^a-z0-9]/g, "") || "png";
        const basePart = origName.replace(/\.[a-zA-Z0-9]+$/, "") || "image";
        const finalName = `${Date.now()}_${basePart}.${ext}`;
        const outPath = dwaPath.join(dwaUploadsDir, finalName);
        dwaFs.writeFileSync(outPath, Buffer.from(match[2], "base64"));
        return res.json({
          ok: true,
          filename: finalName,
          url: `/uploads/${finalName}`,
          storageDir: dwaUploadsDir
        });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.get("/api/admin/uploads", (req, res) => {
      try {
        const entries = dwaFs.readdirSync(dwaUploadsDir, { withFileTypes: true })
          .filter((d) => d.isFile())
          .map((d) => {
            const full = dwaPath.join(dwaUploadsDir, d.name);
            const st = dwaFs.statSync(full);
            return {
              filename: d.name,
              url: `/uploads/${encodeURIComponent(d.name)}`,
              sizeKb: Math.max(1, Math.round(st.size / 1024)),
              mtimeMs: st.mtimeMs
            };
          })
          .sort((a, b) => b.mtimeMs - a.mtimeMs);
        return res.json({ ok: true, files: entries, storageDir: dwaUploadsDir });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.delete("/api/admin/uploads/:filename", (req, res) => {
      try {
        const safeName = sanitizeUploadName(req.params.filename);
        if (!safeName) {
          return res.status(400).json({ ok: false, error: "Невалидно име на файл." });
        }
        const target = dwaPath.join(dwaUploadsDir, safeName);
        if (!dwaFs.existsSync(target)) {
          return res.status(404).json({ ok: false, error: "Файлът не е намерен." });
        }
        dwaFs.unlinkSync(target);
        return res.json({ ok: true, deleted: safeName });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.use("/uploads", expressLib.static(dwaUploadsDir));
  }
})();
// --- DWA ADMIN FULL UPLOAD SUITE END ---

// --- DWA CARDGEN SUITE START ---
(function () {
  const cgFs = require("fs");
  const cgPath = require("path");
  const cgDataRoot = process.env.DATA_DIR || cgPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const cgHistoryFile = cgPath.join(cgDataRoot, "cardgen_history.json");
  cgFs.mkdirSync(cgDataRoot, { recursive: true });

  function readHistory() {
    try {
      if (!cgFs.existsSync(cgHistoryFile)) return [];
      const raw = cgFs.readFileSync(cgHistoryFile, "utf8");
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeHistory(items) {
    cgFs.writeFileSync(cgHistoryFile, JSON.stringify(items.slice(0, 200), null, 2), "utf8");
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.get("/api/cardgen/history", (req, res) => {
      return res.json({ ok: true, items: readHistory() });
    });

    app.post("/api/cardgen/log", expressLib.json({ limit: "2mb" }), (req, res) => {
      try {
        const body = req.body || {};
        if (body.clear === true) {
          writeHistory([]);
          return res.json({ ok: true, items: [] });
        }
        const batch = Array.isArray(body.cards) ? body.cards : [];
        if (!batch.length) {
          return res.status(400).json({ ok: false, error: "Липсват генерирани карти." });
        }
        const current = readHistory();
        const entry = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          brand: String(body.brand || "MIXED"),
          count: batch.length,
          cards: batch.slice(0, 50)
        };
        const updated = [entry].concat(current).slice(0, 200);
        writeHistory(updated);
        return res.json({ ok: true, entry, items: updated });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });
  }
})();
// --- DWA CARDGEN SUITE END ---

// --- DWA FORUM SUITE START ---
(function () {
  const fmFs = require("fs");
  const fmPath = require("path");
  const fmDataRoot = process.env.DATA_DIR || fmPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const fmPostsFile = fmPath.join(fmDataRoot, "forum_posts.json");
  fmFs.mkdirSync(fmDataRoot, { recursive: true });

  function defaultPosts() {
    return [
      {
        id: "welcome-1",
        title: "Добре дошли във форума на DARKWEBARMY",
        category: "GENERAL",
        author: "ADMIN",
        body: "Тук можете да публикувате нови теми, да обсъждате модули, Tor достъпа на порт 6767 и споделяте полезни бележки.",
        createdAt: new Date().toISOString(),
        replies: [
          {
            id: "rep-1",
            author: "SYSTEM",
            text: "Форумът е свързан с локалното дисково хранилище на сървъра.",
            createdAt: new Date().toISOString()
          }
        ]
      }
    ];
  }

  function readPosts() {
    try {
      if (!fmFs.existsSync(fmPostsFile)) {
        const init = defaultPosts();
        fmFs.writeFileSync(fmPostsFile, JSON.stringify(init, null, 2), "utf8");
        return init;
      }
      const parsed = JSON.parse(fmFs.readFileSync(fmPostsFile, "utf8") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return defaultPosts();
    }
  }

  function writePosts(posts) {
    fmFs.writeFileSync(fmPostsFile, JSON.stringify(posts.slice(0, 300), null, 2), "utf8");
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.get("/api/forum/posts", (req, res) => {
      return res.json({ ok: true, posts: readPosts() });
    });

    app.post("/api/forum/posts", expressLib.json({ limit: "1mb" }), (req, res) => {
      try {
        const b = req.body || {};
        const title = String(b.title || "").trim().slice(0, 140);
        const body = String(b.body || "").trim().slice(0, 4000);
        const category = String(b.category || "GENERAL").trim().toUpperCase().slice(0, 24) || "GENERAL";
        const author = String(b.author || "ANON").trim().slice(0, 40) || "ANON";

        if (!title || !body) {
          return res.status(400).json({ ok: false, error: "Въведи заглавие и текст на темата." });
        }

        const post = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title,
          category,
          author,
          body,
          createdAt: new Date().toISOString(),
          replies: []
        };

        const posts = readPosts();
        posts.unshift(post);
        writePosts(posts);
        return res.json({ ok: true, post, posts });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.post("/api/forum/posts/:id/replies", expressLib.json({ limit: "512kb" }), (req, res) => {
      try {
        const postId = String(req.params.id || "");
        const b = req.body || {};
        const text = String(b.text || "").trim().slice(0, 2000);
        const author = String(b.author || "ANON").trim().slice(0, 40) || "ANON";

        if (!text) {
          return res.status(400).json({ ok: false, error: "Напиши отговор." });
        }

        const posts = readPosts();
        const target = posts.find((p) => p.id === postId);
        if (!target) {
          return res.status(404).json({ ok: false, error: "Темата не е намерена." });
        }

        if (!Array.isArray(target.replies)) target.replies = [];
        const reply = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          author,
          text,
          createdAt: new Date().toISOString()
        };
        target.replies.push(reply);
        writePosts(posts);
        return res.json({ ok: true, reply, post: target, posts });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.delete("/api/forum/posts/:id", (req, res) => {
      try {
        const postId = String(req.params.id || "");
        const posts = readPosts();
        const next = posts.filter((p) => p.id !== postId);
        if (next.length === posts.length) {
          return res.status(404).json({ ok: false, error: "Темата не е намерена." });
        }
        writePosts(next);
        return res.json({ ok: true, deletedId: postId, posts: next });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });
  }
})();
// --- DWA FORUM SUITE END ---

// --- DWA AUTH SUITE START ---
(function () {
  const auFs = require("fs");
  const auPath = require("path");
  const auCrypto = require("crypto");
  const auDataRoot = process.env.DATA_DIR || auPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const auUsersFile = auPath.join(auDataRoot, "users.json");
  auFs.mkdirSync(auDataRoot, { recursive: true });

  function hashSecret(secret, salt) {
    const useSalt = salt || auCrypto.randomBytes(16).toString("hex");
    const derived = auCrypto.scryptSync(String(secret), useSalt, 64).toString("hex");
    return `${useSalt}:${derived}`;
  }

  function verifySecret(secret, stored) {
    const parts = String(stored || "").split(":");
    if (parts.length !== 2) return false;
    const [salt, expectedHex] = parts;
    const actualBuf = auCrypto.scryptSync(String(secret), salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (actualBuf.length !== expectedBuf.length) return false;
    return auCrypto.timingSafeEqual(actualBuf, expectedBuf);
  }

  function readUsers() {
    try {
      if (!auFs.existsSync(auUsersFile)) return [];
      const parsed = JSON.parse(auFs.readFileSync(auUsersFile, "utf8") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeUsers(users) {
    auFs.writeFileSync(auUsersFile, JSON.stringify(users.slice(0, 500), null, 2), "utf8");
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.get("/api/auth/status", (req, res) => {
      const users = readUsers();
      return res.json({ ok: true, count: users.length });
    });

    app.post("/api/auth/register", expressLib.json({ limit: "256kb" }), (req, res) => {
      try {
        const b = req.body || {};
        const email = String(b.email || "").trim().toLowerCase();
        const pass1 = String(b.pass1 || "");
        const pass2 = String(b.pass2 || "");

        if (!email || email.indexOf("@") === -1) {
          return res.status(400).json({ ok: false, error: "Въведи валиден Gmail / email." });
        }
        if (pass1.length < 4 || pass2.length < 4) {
          return res.status(400).json({ ok: false, error: "И двете пароли трябва да са поне 4 символа." });
        }

        const users = readUsers();
        const existingIdx = users.findIndex((u) => u.email === email);
        const record = {
          email,
          pass1Hash: hashSecret(pass1),
          pass2Hash: hashSecret(pass2),
          updatedAt: new Date().toISOString()
        };

        if (existingIdx !== -1) {
          users[existingIdx] = record;
        } else {
          users.unshift(record);
        }
        writeUsers(users);
        return res.json({ ok: true, email, message: "Регистрацията е записана и влязохте в профила." });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.post("/api/auth/login", expressLib.json({ limit: "256kb" }), (req, res) => {
      try {
        const b = req.body || {};
        const email = String(b.email || "").trim().toLowerCase();
        const pass1 = String(b.pass1 || "");
        const pass2 = String(b.pass2 || "");

        if (!email || !pass1 || !pass2) {
          return res.status(400).json({ ok: false, error: "Попълни имейл, Парола 1 и Парола 2." });
        }

        const users = readUsers();
        const user = users.find((u) => u.email === email);
        if (!user) {
          return res.status(404).json({ ok: false, error: "Няма регистриран акаунт с този имейл." });
        }

        const ok1 = verifySecret(pass1, user.pass1Hash);
        const ok2 = verifySecret(pass2, user.pass2Hash);
        if (!ok1 || !ok2) {
          return res.status(401).json({ ok: false, error: "Грешна Парола 1 или Парола 2." });
        }

        return res.json({ ok: true, email, message: "Входът е успешен." });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });
  }
})();
// --- DWA AUTH SUITE END ---

// --- DWA CYBER SECURITY FULL START ---
(function () {
  const csFs = require("fs");
  const csPath = require("path");
  const csDataRoot = process.env.DATA_DIR || csPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const csUploadsDir = csPath.join(csDataRoot, "uploads");
  const csItemsFile = csPath.join(csDataRoot, "cyber_items.json");
  csFs.mkdirSync(csUploadsDir, { recursive: true });

  function cleanCsName(name) {
    return csPath.basename(String(name || "")).replace(/[^a-zA-Z0-9._-]/g, "_");
  }

  function saveCsDataUrl(dataUrl, filename) {
    const str = String(dataUrl || "");
    const m = str.match(/^data:([a-zA-Z0-9.+\/-]+);base64,(.+)$/);
    if (!m) return null;
    const mime = m[1].toLowerCase();
    let ext = "bin";
    if (mime.indexOf("jpeg") !== -1 || mime.indexOf("jpg") !== -1) ext = "jpg";
    else if (mime.indexOf("png") !== -1) ext = "png";
    else if (mime.indexOf("webp") !== -1) ext = "webp";
    else if (mime.indexOf("gif") !== -1) ext = "gif";
    else if (mime.indexOf("mp4") !== -1) ext = "mp4";
    else if (mime.indexOf("webm") !== -1) ext = "webm";
    else if (mime.indexOf("zip") !== -1) ext = "zip";
    else if (mime.indexOf("pdf") !== -1) ext = "pdf";
    else if (mime.indexOf("android.package-archive") !== -1 || mime.indexOf("apk") !== -1) ext = "apk";
    else {
      const origExt = (csPath.extname(cleanCsName(filename || "")).replace(/[^a-zA-Z0-9]/g, "") || "").toLowerCase();
      if (origExt) ext = origExt;
    }
    const base = cleanCsName(filename || "cyber").replace(/\.[a-zA-Z0-9]+$/, "") || "cyber";
    const finalName = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${base}.${ext}`;
    csFs.writeFileSync(csPath.join(csUploadsDir, finalName), Buffer.from(m[2], "base64"));
    return {
      filename: finalName,
      url: `/uploads/${encodeURIComponent(finalName)}`
    };
  }

  function loadCsItems() {
    try {
      if (!csFs.existsSync(csItemsFile)) {
        csFs.writeFileSync(csItemsFile, "[]", "utf8");
        return [];
      }
      const parsed = JSON.parse(csFs.readFileSync(csItemsFile, "utf8") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCsItems(items) {
    csFs.writeFileSync(csItemsFile, JSON.stringify(items.slice(0, 500), null, 2), "utf8");
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.get("/api/cyber/items", (req, res) => {
      return res.json({ ok: true, items: loadCsItems() });
    });

    app.post("/api/cyber/items", expressLib.json({ limit: "50mb" }), (req, res) => {
      try {
        const b = req.body || {};
        const title = String(b.title || "").trim().slice(0, 140);
        if (!title) {
          return res.status(400).json({ ok: false, error: "Vuvedi zaglavie na zashtitata / modula." });
        }

        let imageUrl = String(b.imageUrl || "").trim();
        if (b.imageDataUrl) {
          const savedImg = saveCsDataUrl(b.imageDataUrl, b.imageFilename || "cyber.png");
          if (savedImg) imageUrl = savedImg.url;
        }

        let videoUrl = String(b.videoUrl || "").trim();
        let videoName = String(b.videoName || "").trim();
        if (b.videoDataUrl) {
          const savedVid = saveCsDataUrl(b.videoDataUrl, b.videoFilename || "demo.mp4");
          if (savedVid) {
            videoUrl = savedVid.url;
            videoName = savedVid.filename;
          }
        }

        let fileUrl = String(b.fileUrl || "").trim();
        let fileName = String(b.fileName || "").trim();
        if (b.fileDataUrl) {
          const savedFile = saveCsDataUrl(b.fileDataUrl, b.fileFilename || "package.zip");
          if (savedFile) {
            fileUrl = savedFile.url;
            fileName = savedFile.filename;
          }
        }

        const item = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title,
          type: String(b.type || "DEFENSE").trim().toUpperCase(),
          price: String(b.price || "0").trim() || "0",
          currency: String(b.currency || "EUR").trim().toUpperCase() || "EUR",
          howItWorks: String(b.howItWorks || "").trim().slice(0, 4000),
          code: String(b.code || "").slice(0, 20000),
          script: String(b.script || "").slice(0, 20000),
          imageUrl,
          videoUrl,
          videoName,
          fileUrl,
          fileName,
          createdAt: new Date().toISOString()
        };

        const items = loadCsItems();
        items.unshift(item);
        saveCsItems(items);
        return res.json({ ok: true, item, items });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.delete("/api/cyber/items/:id", (req, res) => {
      try {
        const id = String(req.params.id || "");
        const items = loadCsItems();
        const next = items.filter((it) => it.id !== id);
        if (next.length === items.length) {
          return res.status(404).json({ ok: false, error: "Zapisut ne e nameren." });
        }
        saveCsItems(next);
        return res.json({ ok: true, deletedId: id, items: next });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });

    app.use("/uploads", expressLib.static(csUploadsDir));
  }
})();
// --- DWA CYBER SECURITY FULL END ---

// --- DWA MARAUDER OLLAMA 7-MODELS BACKEND START ---
(function () {
  const moFs = require("fs");
  const moPath = require("path");
  const moHttp = require("http");
  const moHttps = require("https");
  const { execFile } = require("child_process");

  const moDataRoot = process.env.DATA_DIR || moPath.join(process.env.HOME || "/tmp", "DWA_SSD_DATA");
  const moStateFile = moPath.join(moDataRoot, "marauder_ollama_state.json");
  const moLogFile = moPath.join(moDataRoot, "marauder_ollama_log.json");
  const moOllamaBase = String(process.env.OLLAMA_URL || process.env.MARAUDER_OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
  const moOfflineCmd = String(process.env.MARAUDER_OFFLINE_CMD || "marauder-llm-offline").trim();

  moFs.mkdirSync(moDataRoot, { recursive: true });

  const DEFAULT_SEVEN_MODELS = [
    "llama3.2:3b",
    "mistral:7b",
    "qwen2.5-coder:7b",
    "gemma2:2b",
    "deepseek-r1:7b",
    "phi3:mini",
    "codellama:7b"
  ];

  function readJsonSafe(filePath, fallback) {
    try {
      if (!moFs.existsSync(filePath)) return fallback;
      return JSON.parse(moFs.readFileSync(filePath, "utf8"));
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonSafe(filePath, data) {
    moFs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  }

  function buildSevenModels(installedNames) {
    const cleanInstalled = Array.isArray(installedNames)
      ? installedNames.map((x) => String(x || "").trim()).filter(Boolean)
      : [];

    const envModels = String(process.env.MARAUDER_MODELS || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    const merged = [];
    for (const m of cleanInstalled) {
      if (!merged.includes(m)) merged.push(m);
      if (merged.length === 7) break;
    }
    for (const m of envModels) {
      if (!merged.includes(m)) merged.push(m);
      if (merged.length === 7) break;
    }
    for (const m of DEFAULT_SEVEN_MODELS) {
      if (!merged.includes(m)) merged.push(m);
      if (merged.length === 7) break;
    }
    return merged.slice(0, 7);
  }

  function httpJsonRequest(urlStr, method, payloadObj, timeoutMs) {
    return new Promise((resolve, reject) => {
      try {
        const u = new URL(urlStr);
        const client = u.protocol === "https:" ? moHttps : moHttp;
        const bodyStr = payloadObj ? JSON.stringify(payloadObj) : null;
        const req = client.request(
          {
            hostname: u.hostname,
            port: u.port || (u.protocol === "https:" ? 443 : 80),
            path: u.pathname + (u.search || ""),
            method: method || "GET",
            headers: Object.assign(
              { Accept: "application/json" },
              bodyStr
                ? {
                    "Content-Type": "application/json",
                    "Content-Length": Buffer.byteLength(bodyStr)
                  }
                : {}
            ),
            timeout: timeoutMs || 60000
          },
          (res) => {
            let chunks = "";
            res.on("data", (c) => { chunks += c.toString("utf8"); });
            res.on("end", () => {
              if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
                return reject(new Error(`Ollama HTTP ${res.statusCode}: ${chunks.slice(0, 300)}`));
              }
              try {
                resolve(JSON.parse(chunks || "{}"));
              } catch (e) {
                resolve({ raw: chunks });
              }
            });
          }
        );
        req.on("timeout", () => {
          req.destroy(new Error("Ollama request timeout"));
        });
        req.on("error", reject);
        if (bodyStr) req.write(bodyStr);
        req.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  async function fetchOllamaSnapshot() {
    const state = readJsonSafe(moStateFile, { activeModel: DEFAULT_SEVEN_MODELS[0] });
    try {
      const tagsData = await httpJsonRequest(`${moOllamaBase}/api/tags`, "GET", null, 5000);
      const installed = Array.isArray(tagsData && tagsData.models)
        ? tagsData.models.map((m) => m.name || m.model).filter(Boolean)
        : [];
      const models = buildSevenModels(installed);
      const activeModel = models.includes(state.activeModel) ? state.activeModel : models[0];
      return {
        ok: true,
        online: true,
        ollamaUrl: moOllamaBase,
        installedModels: installed,
        models,
        activeModel
      };
    } catch (err) {
      const models = buildSevenModels([]);
      const activeModel = models.includes(state.activeModel) ? state.activeModel : models[0];
      return {
        ok: true,
        online: false,
        ollamaUrl: moOllamaBase,
        error: err.message,
        installedModels: [],
        models,
        activeModel
      };
    }
  }

  function runOfflineFallback(model, prompt) {
    return new Promise((resolve) => {
      execFile(
        moOfflineCmd,
        ["--model", model, "--prompt", prompt],
        { timeout: 25000 },
        (err, stdout, stderr) => {
          if (err) {
            resolve({
              ok: false,
              error: `Ollama nedostupna i ${moOfflineCmd} ne vurna rezultat (${err.message}).`
            });
            return;
          }
          resolve({
            ok: true,
            reply: String(stdout || stderr || "").trim() || "Pusto izhodno suobshtenie ot marauder-llm-offline.",
            source: moOfflineCmd
          });
        }
      );
    });
  }

  if (typeof app !== "undefined" && typeof app.post === "function") {
    const expressLib = require("express");

    app.get("/api/marauder/ollama/status", async (req, res) => {
      const snap = await fetchOllamaSnapshot();
      return res.json(snap);
    });

    app.post("/api/marauder/ollama/model", expressLib.json({ limit: "64kb" }), async (req, res) => {
      const snap = await fetchOllamaSnapshot();
      const requested = String((req.body && req.body.model) || "").trim();
      if (!requested || !snap.models.includes(requested)) {
        return res.status(400).json({ ok: false, error: "Izberi validen ot 7-te modela.", models: snap.models });
      }
      writeJsonSafe(moStateFile, { activeModel: requested, updatedAt: new Date().toISOString() });
      return res.json({ ok: true, activeModel: requested, models: snap.models });
    });

    app.post("/api/marauder/ollama/chat", expressLib.json({ limit: "2mb" }), async (req, res) => {
      try {
        const body = req.body || {};
        const prompt = String(body.prompt || "").trim();
        if (!prompt) {
          return res.status(400).json({ ok: false, error: "Vuvedi suobshtenie / prompt za konzolata." });
        }

        const snap = await fetchOllamaSnapshot();
        const chosenModel = String(body.model || snap.activeModel || snap.models[0]).trim();
        writeJsonSafe(moStateFile, { activeModel: chosenModel, updatedAt: new Date().toISOString() });

        let replyText = "";
        let engineUsed = "ollama";

        try {
          const chatRes = await httpJsonRequest(
            `${moOllamaBase}/api/chat`,
            "POST",
            {
              model: chosenModel,
              stream: false,
              messages: [{ role: "user", content: prompt }]
            },
            120000
          );
          replyText = String(
            (chatRes && chatRes.message && chatRes.message.content) ||
            (chatRes && chatRes.response) ||
            ""
          ).trim();
        } catch (ollamaErr) {
          const fb = await runOfflineFallback(chosenModel, prompt);
          if (!fb.ok) {
            return res.status(502).json({
              ok: false,
              error: `Greshka pri svurzvaneto s Ollama (${ollamaErr.message}). Proveri dali vurti ollama serve na ${moOllamaBase}.`
            });
          }
          replyText = fb.reply;
          engineUsed = fb.source;
        }

        const logs = readJsonSafe(moLogFile, []);
        const entry = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          model: chosenModel,
          engine: engineUsed,
          prompt,
          reply: replyText,
          createdAt: new Date().toISOString()
        };
        const nextLogs = [entry].concat(Array.isArray(logs) ? logs : []).slice(0, 100);
        writeJsonSafe(moLogFile, nextLogs);

        return res.json({
          ok: true,
          model: chosenModel,
          engine: engineUsed,
          reply: replyText,
          logs: nextLogs
        });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    });
  }
})();
// --- DWA MARAUDER OLLAMA 7-MODELS BACKEND END ---
