const crypto = require("crypto");

const buckets = new Map();
const blockedUntil = new Map();
const alerts = [];

const WINDOW_MS = 60 * 1000;
const MAX_REQ_PER_WINDOW = 140;
const BLOCK_DURATION_MS = 5 * 60 * 1000;

const SUSPICIOUS_PATTERNS = [
  /(\bunion\b.*\bselect\b|\bdrop\b\s+\btable\b|\binsert\b\s+\binto\b|\bor\b\s+1\s*=\s*1)/i,
  /(<script\b|javascript:|onerror\s*=|onload\s*=|eval\s*\()/i,
  /(\.\.\/|\.\.\\|%2e%2e%2f|%2e%2e\\)/i,
  /(\/etc\/passwd|cmd\.exe|powershell\b|whoami\b|cat\s+\/etc)/i
];

const SCANNER_AGENTS = /(sqlmap|nikto|acunetix|masscan|nmap|dirbuster|gobuster|wpscan)/i;

function getClientIp(req) {
  const cf = req.headers["cf-connecting-ip"];
  if (cf) return String(cf).trim();
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    const parts = String(xff).split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[0];
  }
  return req.socket?.remoteAddress || "unknown";
}

function recordAlert(type, ip, path, detail) {
  alerts.unshift({
    id: crypto.randomBytes(6).toString("hex"),
    time: new Date().toISOString(),
    type,
    ip,
    path,
    detail
  });
  if (alerts.length > 200) alerts.length = 200;
}

function isPayloadSuspicious(input) {
  if (!input) return false;
  return SUSPICIOUS_PATTERNS.some((rx) => rx.test(input));
}

function blueTeamShield(options = {}) {
  const allowTor = options.allowTor !== false;
  const maxReq = options.maxRequestsPerMinute || MAX_REQ_PER_WINDOW;

  // Pochistvane na stari zapisi na vseki 2 minuti
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of buckets.entries()) {
      if (now - entry.start > WINDOW_MS * 2) buckets.delete(ip);
    }
    for (const [ip, until] of blockedUntil.entries()) {
      if (now > until) blockedUntil.delete(ip);
    }
  }, 120 * 1000).unref();

  return function shieldMiddleware(req, res, next) {
    const now = Date.now();
    const ip = getClientIp(req);
    const ua = String(req.headers["user-agent"] || "");
    const rawUrl = String(req.originalUrl || req.url || "");
    const isTorTraffic =
      Boolean(req.headers["x-tor-exit"]) ||
      String(req.headers["host"] || "").endsWith(".onion");

    // Hardened security headers
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");

    // Tekusht blok
    const until = blockedUntil.get(ip);
    if (until && now < until) {
      return res.status(429).json({
        error: "Temporarily rate-limited by Blue Team Shield",
        retryAfterSeconds: Math.ceil((until - now) / 1000)
      });
    }

    // Proverka za agresivni skeneri
    if (SCANNER_AGENTS.test(ua)) {
      blockedUntil.set(ip, now + BLOCK_DURATION_MS);
      recordAlert("SCANNER_UA", ip, rawUrl, ua.slice(0, 120));
      return res.status(403).json({ error: "Forbidden by Blue Team policy" });
    }

    // Proverka na URL i query parametri za attack signatures
    let bodySnippet = "";
    if (req.body && typeof req.body === "object") {
      try {
        bodySnippet = JSON.stringify(req.body).slice(0, 4000);
      } catch (_) {}
    }

    if (isPayloadSuspicious(rawUrl) || isPayloadSuspicious(bodySnippet)) {
      recordAlert("MALICIOUS_PAYLOAD", ip, rawUrl, isTorTraffic ? "TOR_EXIT" : "DIRECT");
      return res.status(400).json({ error: "Blocked suspicious payload by Blue Team Shield" });
    }

    // Rate limiting (po-svoboden limit za Tor exit nodove, koito spodelqt IP-ta)
    const effectiveLimit = isTorTraffic && allowTor ? maxReq * 3 : maxReq;
    let bucket = buckets.get(ip);
    if (!bucket || now - bucket.start > WINDOW_MS) {
      bucket = { start: now, count: 1 };
    } else {
      bucket.count += 1;
    }
    buckets.set(ip, bucket);

    if (bucket.count > effectiveLimit) {
      blockedUntil.set(ip, now + BLOCK_DURATION_MS);
      recordAlert("RATE_LIMIT_FLOOD", ip, rawUrl, `count=${bucket.count}`);
      return res.status(429).json({ error: "Too many requests — Blue Team rate limit active" });
    }

    next();
  };
}

blueTeamShield.getTelemetry = function getTelemetry() {
  return {
    activeBuckets: buckets.size,
    currentlyBlockedIps: blockedUntil.size,
    recentAlerts: alerts.slice(0, 50)
  };
};

module.exports = blueTeamShield;
