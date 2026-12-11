const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3099;
const BOT_TOKEN = process.env.BOT_TOKEN || "9118423781:AAHQw-5gzQ7CdVK-wwbncJWUrHro52PsmG0";
const KEEPER_ACCOUNT = "UQBOxLg-Vq86U_y1oJyUFTmvn6tedptaPQ4d3CDUq4O2T_7H";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const SETTLEMENT_LOG = path.join(__dirname, "keeper-settlements.json");

const PACKAGES = [
  { code: "1", title: "DARKWEBARMY", buttonId: "S8KFW624Z7X4N", eur: 5.0, date: "10.12.26" },
  { code: "2", title: "DARKWEBARMY DAIMOND", buttonId: "49F8HRNSJ676U", eur: 75.0, date: "10.12.26" },
  { code: "3", title: "DARKWEBARMY GOLD", buttonId: "WMN6ENJAYVURA", eur: 50.0, date: "10.12.26" },
  { code: "4", title: "DARKWEBARMY", buttonId: "GZZXJ3Y53LYZG", eur: 20.0, date: "10.12.26" },
  { code: "5", title: "RED", buttonId: "KGB8ECQKWYB8Q", eur: 10.0, date: "25.11.26" },
  { code: "6", title: "RED-SOFTWARE-TEAM", buttonId: "BWG4AH3MMH8T6", eur: 100000.0, date: "22.11.26" },
  { code: "7", title: "MARAUDER-Al", buttonId: "RPTDVVN5XA4XC", eur: 10.0, date: "21.11.26" }
];

function loadSettlements() {
  try {
    if (!fs.existsSync(SETTLEMENT_LOG)) return [];
    return JSON.parse(fs.readFileSync(SETTLEMENT_LOG, "utf8"));
  } catch (_) {
    return [];
  }
}

function appendSettlement(entry) {
  const list = loadSettlements();
  list.push(entry);
  fs.writeFileSync(SETTLEMENT_LOG, JSON.stringify(list, null, 2), "utf8");
  return entry;
}

function buildPaypalLink(pkg, customEur, mode) {
  const amount = Number(customEur || pkg.eur || 1).toFixed(2);
  const customNote = encodeURIComponent(`${mode}|${pkg.title}|Keeper:${KEEPER_ACCOUNT}`);
  return `https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=${encodeURIComponent(pkg.buttonId)}&amount=${encodeURIComponent(amount)}&currency_code=EUR&custom=${customNote}`;
}

async function tgSend(chatId, text, replyMarkup) {
  const payload = { chat_id: chatId, text };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

function buildMenuText() {
  const list = PACKAGES.map(
    (p) => `${p.code}. ${p.title} (${p.eur.toFixed(2)} EUR) [ID: ${p.buttonId}]`
  ).join("\n");
  return (
    `DARKWEBARMY & RED SOFTWARE TEAM — Плащания и дарения (PayPal)\n` +
    `Keeper сметка: ${KEEPER_ACCOUNT}\n\n` +
    `${list}\n\n` +
    `Команди:\n` +
    `/pay <номер> <сума_EUR> [purchase|donation]\n` +
    `/keeper`
  );
}

async function handleTelegramUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.text) return;

  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text === "/start" || text === "/menu" || text === "/pay") {
    const inlineKeyboard = {
      inline_keyboard: PACKAGES.map((p) => [
        {
          text: `PayPal: ${p.title} (${p.eur} EUR)`,
          url: buildPaypalLink(p, p.eur, "purchase")
        },
        {
          text: `Дари: ${p.title}`,
          url: buildPaypalLink(p, p.eur, "donation")
        }
      ])
    };
    await tgSend(chatId, buildMenuText(), inlineKeyboard);
    return;
  }

  if (text === "/keeper") {
    await tgSend(chatId, `Целева Keeper сметка:\n${KEEPER_ACCOUNT}`);
    return;
  }

  if (text.startsWith("/pay ")) {
    const parts = text.split(/\s+/);
    const pkg = PACKAGES.find((p) => p.code === parts[1]);
    const amount = Number(parts[2]) > 0 ? Number(parts[2]) : pkg ? pkg.eur : 5;
    const mode = parts[3] === "donation" ? "donation" : "purchase";

    if (!pkg) {
      await tgSend(chatId, "Невалиден номер на пакет. Използвай /menu за списък (1-7).");
      return;
    }

    const link = buildPaypalLink(pkg, amount, mode);
    await tgSend(
      chatId,
      `Пакет: ${pkg.title}\nРежим: ${mode === "donation" ? "Дарение" : "Покупка"}\nСума: ${amount.toFixed(2)} EUR\nKeeper: ${KEEPER_ACCOUNT}\n\nЛинк за плащане (баланс / карта / банка / PayPal):\n${link}`
    );
  }
}

async function pollTelegram() {
  let offset = 0;
  while (true) {
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?timeout=25&offset=${offset}`
      );
      const data = await res.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const upd of data.result) {
          offset = upd.update_id + 1;
          await handleTelegramUpdate(upd);
        }
      }
    } catch (_) {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, keeper: KEEPER_ACCOUNT, packages: PACKAGES.length }));
    return;
  }

  if (req.method === "GET" && req.url === "/settlements") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ keeperAccount: KEEPER_ACCOUNT, settlements: loadSettlements() }));
    return;
  }

  if (req.method === "POST" && req.url === "/paypal-webhook") {
    if (WEBHOOK_SECRET && req.headers["x-webhook-secret"] !== WEBHOOK_SECRET) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "Unauthorized webhook" }));
      return;
    }
    try {
      const body = await readJsonBody(req);
      const status = body.event_type || body.payment_status || "RECORDED";
      const record = appendSettlement({
        id: `stl_${Date.now()}`,
        keeperAccount: KEEPER_ACCOUNT,
        status,
        buttonId: body.hosted_button_id || body.buttonId || null,
        amount: body.amount || null,
        currency: body.currency || "EUR",
        rawRef: body.id || body.txn_id || null,
        createdAt: new Date().toISOString()
      });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, settlement: record }));
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
    return;
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      service: "pay-bridge",
      keeperAccount: KEEPER_ACCOUNT,
      endpoints: ["/health", "/settlements", "/paypal-webhook"],
      packages: PACKAGES.map((p) => ({
        ...p,
        purchaseUrl: buildPaypalLink(p, p.eur, "purchase"),
        donationUrl: buildPaypalLink(p, p.eur, "donation")
      }))
    })
  );
});

server.listen(PORT, () => {
  console.log(`pay-bridge listening on :${PORT} -> Keeper: ${KEEPER_ACCOUNT}`);
  pollTelegram();
});
