// Run locally with environment variables already set; never put tokens in source or command arguments.
const { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, APP_URL } = process.env;
if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_WEBHOOK_SECRET || !APP_URL) throw new Error('Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and APP_URL in your local environment.');
const url = new URL('/api/telegram/webhook', APP_URL);
if (url.protocol !== 'https:') throw new Error('APP_URL must be an HTTPS origin.');
const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: url.href, secret_token: TELEGRAM_WEBHOOK_SECRET, allowed_updates: ['message'] }),
});
const result = await response.json();
if (!response.ok || !result.ok) throw new Error('Telegram rejected webhook setup. Check bot and deployment settings.');
console.log('Telegram webhook configured.');
