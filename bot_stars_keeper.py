import os
from telegram import Update, LabeledPrice, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, PreCheckoutQueryHandler, MessageHandler, filters, ContextTypes

BOT_TOKEN = "9118423781:AAHQw-5gzQ7CdVK-wwbncJWUrHro52PsmG0"
KEEPER_WALLET = "UQBOxLg-Vq86U_y1oJyUFTmvn6tedptaPQ4d3CDUq4O2T_7H"
ADMIN_TG_ID = 0  # Сложи твоя числов Telegram ID тук за нотификации

CATALOG = {
    "dwa5": {"title": "DARKWEBARMY (5€)", "stars": 250, "pp_id": "S8KFW624Z7X4N"},
    "dwa20": {"title": "DARKWEBARMY (20€)", "stars": 1000, "pp_id": "GZZXJ3Y53LYZG"},
    "gold50": {"title": "DARKWEBARMY GOLD (50€)", "stars": 2500, "pp_id": "WMN6ENJAYVURA"},
    "diamond75": {"title": "DARKWEBARMY DAIMOND (75€)", "stars": 3750, "pp_id": "49F8HRNSJ676U"},
}

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    kb = [
        [InlineKeyboardButton("⭐ DARKWEBARMY (250 Stars)", callback_data="buy_dwa5")],
        [InlineKeyboardButton("⭐ DARKWEBARMY GOLD (2500 Stars)", callback_data="buy_gold50")],
        [InlineKeyboardButton("⭐ DARKWEBARMY DAIMOND (3750 Stars)", callback_data="buy_diamond75")],
    ]
    txt = (
        "⚡ <b>DARKWEBARMY • MARAUDER-AI PAY BOT</b>\n\n"
        f"💎 <b>Keeper портфейл:</b> <code>{KEEPER_WALLET}</code>\n"
        "Избери пакет за плащане със <b>Telegram Stars</b> или използвай /pay &lt;код&gt;:"
    )
    await update.message.reply_text(txt, parse_mode="HTML", reply_markup=InlineKeyboardMarkup(kb))

async def send_star_invoice(chat_id: int, key: str, context: ContextTypes.DEFAULT_TYPE):
    item = CATALOG.get(key, CATALOG["dwa5"])
    await context.bot.send_invoice(
        chat_id=chat_id,
        title=item["title"],
        description=f"Marketplace плащане • Keeper payout: {KEEPER_WALLET}",
        payload=f"mkt:{key}:{item['pp_id']}",
        provider_token="",  # За Telegram Stars (XTR) остава празен низ
        currency="XTR",
        prices=[LabeledPrice(label=item["title"], amount=item["stars"])],
    )

async def button_cb(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()
    if query.data.startswith("buy_"):
        key = query.data.replace("buy_", "", 1)
        await send_star_invoice(query.message.chat_id, key, context)

async def precheckout_cb(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.pre_checkout_query.answer(ok=True)

async def successful_payment_cb(update: Update, context: ContextTypes.DEFAULT_TYPE):
    sp = update.message.successful_payment
    msg = (
        f"✅ Успешно плащане със Stars!\n"
        f"Сума: {sp.total_amount} {sp.currency}\n"
        f"Payload: {sp.invoice_payload}\n"
        f"Keeper адрес за сетълмънт: {KEEPER_WALLET}"
    )
    await update.message.reply_text(msg)
    if ADMIN_TG_ID:
        await context.bot.send_message(chat_id=ADMIN_TG_ID, text=f"💰 Ново плащане от @{update.effective_user.username}:\n{msg}")

def main():
    app = Application.builder().token(BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.StatusUpdate.SUCCESSFUL_PAYMENT, successful_payment_cb))
    from telegram.ext import CallbackQueryHandler
    app.add_handler(CallbackQueryHandler(button_cb))
    app.add_handler(PreCheckoutQueryHandler(precheckout_cb))
    app.run_polling()

if __name__ == "__main__":
    main()
