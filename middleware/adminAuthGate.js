function adminAuthGate(req, res, next) {
  // Пропускаме GET заявките, за да вижда всеки продуктите и състоянието
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }

  const configuredToken = process.env.ADMIN_TOKEN;
  // Ако не е зададен ADMIN_TOKEN в средата, не чупим съществуващия поток
  if (!configuredToken) {
    return next();
  }

  const providedToken =
    req.headers["x-admin-token"] ||
    (req.body && req.body.adminToken) ||
    "";

  if (String(providedToken) !== String(configuredToken)) {
    return res.status(401).json({
      error: "Unauthorized — invalid or missing X-Admin-Token"
    });
  }

  return next();
}

module.exports = adminAuthGate;
