# Mening mahallam

Qo‘shni xizmatlari, eko/xayriya va pandus nuqtalari uchun ikki tilli pilot MVP.

## Ishga tushirish

```bash
npm ci
# .env.example dan .env.local yarating va migratsiyalarni bajaring
npm run dev
# production tekshiruvi
npm run build
npm run typecheck
npm test
```

Node.js 22.18+ tavsiya etiladi (testlar Node TypeScript strip-types funksiyasidan foydalanadi). Next.js 15, TypeScript, React, Tailwind CSS va Leaflet ishlatiladi. Vercel root directory: `m-mahalla`. Demo havolasi: https://m-mahallam.vercel.app/ (deployment holatini Vercel’da alohida tekshiring).

`.env.example` dagi kerakli sozlamalarni `.env.local` ga nusxalang; maxfiy qiymatlarni Git’ga kiritmang. Neon sxemasini ilovani ishga tushirishdan oldin [`db/migrations/`](db/migrations/README.md) tartibida tayyorlang. `002` mavjud orphan yozuvlarni avtomatik o‘chirmaydi.

## Ochiq ma’lumotlar

- [`public/data/mahallas.json`](public/data/mahallas.json) — 5 ta namuna mahalla.
- [`public/data/points.geojson`](public/data/points.geojson) — 6 ta GeoJSON nuqtasi: dorixona, poliklinika, bog‘cha, plastik/qog‘oz va kiyim. Xarita ichidan yuklab olinadi.
- [`public/data/services.json`](public/data/services.json) — 4 ta namuna ijrochi.
- [`public/data/requests.json`](public/data/requests.json) — 3 ta namuna so‘rov; vaqtlar shartli.

Fayllar ilovada fetch orqali yuklanadi. Barcha nuqta va ijrochilar **demo/pilot**, tasdiqlanmagan; manzillar, panduslar, ish vaqtlari va reytinglar haqiqiy hayotda foydalanish uchun tekshirilmagan. GeoJSON manbasi `Pilot field demo` — rasmiy statistika yoki OSM obyektlari deb da’vo qilinmaydi. Xarita foni OpenStreetMap hissadorlariniki.

## Imkoniyatlar va cheklovlar

Xaritada kategoriya va pandus filtri, bosiladigan nuqtalar, ro‘yxat va GeoJSON yuklash mavjud. Xizmat sahifasida demo ijrochilar masofa, reyting va javob vaqti bo‘yicha saralanadi. Ikki nuqta orasidagi to‘g‘ri chiziq masofasi Haversine formulasi bilan hisoblanadi; u yo‘llar bo‘ylab marshrut yoki pandus xavfsizligini bildirmaydi. Yordam jarayoni va arizalar prototip; real jo‘natish yoki idora bilan integratsiya yo‘q. Vaqt hisoblari demo, real marshrut navigatsiyasi va yo‘l sharoitlari tekshirilmaydi.

## Jamoa

Jamoa a’zolari va rollari loyiha egasi tomonidan to‘ldiriladi (maksimal 3 kishi). Hech qanday shaxsiy yoki maxfiy kalit repozitoriyga kiritilmasligi kerak.

## Telegram Mini App

Ilova oddiy HTTPS veb-sayt sifatida ham, Telegram WebView ichida ham ishlaydi. Telegram SDK yuklangach Mini App `ready()` va `expand()` bilan ishga tushadi; brauzerda Telegram talab qilinmaydi. Mahalliy demo ma’lumotlar brauzer yoki Telegram WebView xotirasida alohida saqlanishi mumkin va ular avtomatik sinxronlanmaydi. Telegram profilidan ko‘rsatiladigan ma’lumot tasdiqlanmagan; undan autentifikatsiya yoki ruxsat berish uchun foydalanmang.

Bot menyusidan ochish uchun:

1. Vercel’dagi production deployment **READY** ekanini va uning ommaviy HTTPS manzilini tekshiring.
2. Telegram’da @BotFather → `/mybots` → kerakli bot → **Bot Settings → Menu Button → Configure menu button** orqali tugma nomini va aynan shu HTTPS manzilni belgilang. Shu tugma Mini App’ni ochadi. Istasangiz @BotFather’dagi Main Mini App sozlamalarida ham shu URL’ni belgilang.
3. Bot chatidagi menyu tugmasi orqali Telegram mobil ilovasida, keyin shu HTTPS manzil orqali telefon brauzerida ochib tekshiring.

Bot tokenini kodga, repozitoriyga yoki chatga yozmang. Oshkor bo‘lgan tokenni @BotFather orqali darhol bekor qilib, yangisini oling. Botning `/start` webhooki bildirishnomalar uchun akkauntni ulashga xizmat qiladi; menyu tugmasi uchun webhook shart emas. Telegram Mini App foydalanuvchisini keyinchalik autentifikatsiya qilish kerak bo‘lsa, `initData` serverda Telegram talablariga muvofiq tekshirilishi lozim.

## Mahalladoshlar chati — Neon pilot

`/chat/community` shu brauzerdagi profil sessiyasidan foydalanadi. Ismni mahalladoshlarga ko‘rsatish uchun chatga kirishda alohida rozilik olinadi; telefon qidiruvda ko‘rinmaydi. Guruh hamda shaxsiy xabarlar Neon’ga server orqali yoziladi, qidiruv va yozishmalar tanlangan mahalla identifikatori bilan cheklanadi. So‘nggi 100 ta xabar ko‘rsatiladi, ochiq chat 5 soniyada yangilanadi. Ilova ochiq bo‘lganda o‘qilmagan xabar belgisi taxminan 15 soniyada yangilanadi. Sozlangan va foydalanuvchi ruxsat bergan holatda brauzer push va Telegram bildirishnomalari ham mavjud; yetkazilishi kafolatlanmaydi.

Ko‘rildi holati suhbat ko‘rinib turganda oxirgi yuklangan xabarlar uchun qayd etiladi; bu inson xabarni haqiqatan o‘qiganini kafolatlamaydi. Faqat yuboruvchi o‘z xabarini ochganlar ismlarini ko‘radi. Rasm va ovoz yuborish pilot ko‘rinishida mavjud.

Telefon va mahallaga mansublik tasdiqlanmaydi, shu sabab har kim istalgan mahallani tanlay oladi. SMSsiz sessiya brauzer cookie’siga bog‘liq va tiklanmaydi; xabarlar uchdan-uchgacha shifrlanmagan. Bloklash, shikoyat, moderatsiya, hisob/ma’lumotlarni o‘chirish, doimiy rate limit va spam himoyasi hali yo‘q. Shaxsiy ma’lumotlar xavfsizligi va ikki qurilmada yuborish/ko‘rish haqiqiy bazada tekshirilmasdan ommaga chiqarmang.

Hududlar `public/data/locations.json` manba ma’lumotnomasidan olingan: 14 hudud, 205 tuman, 9 471 mahalla. Ro‘yxat rasmiy reyestr emas; manba va litsenziya `public/data/LOCATIONS-SOURCE.md` da. Eski beshta demo mahalla va Supabase chat yozuvlari yangi Neon chatiga avtomatik ko‘chirilmaydi.

## SMSsiz profil ro‘yxati (pilot)

`/profile/register` ma’lumotlarni serverdagi `/api/profile/register` orqali Neon PostgreSQL’ga yozadi. Vercel production muhitida faqat server uchun `DATABASE_URL` sozlanishi kerak (`NEXT_PUBLIC_` ishlatmang). Profil va chat ishlashidan oldin [`db/migrations/README.md`](db/migrations/README.md) bo‘yicha migratsiyalarni bajaring; API runtime DDL ishlatmaydi. Server cookie orqali takroriy saqlashda shu yozuvni yangilaydi; tokenning o‘zi bazada saqlanmaydi.

Telefon va mahallaga mansublik tasdiqlanmaydi; brauzer cookie’si o‘chirilsa yozuvga kirish tiklanmaydi. Cheklangan mahalla ro‘yxati demo; eski Supabase yozuvlari avtomatik ko‘chirilmaydi. Eski Supabase chat yozishmalari Neon’ga ko‘chirilmagan. Shaxsiy ma’lumotlar sababli umumiy ishga tushirishdan oldin CAPTCHA, doimiy server-side rate limiting, ma’lumotlarni o‘chirish/tiklash va mustaqil xavfsizlik tekshiruvi talab qilinadi. Hech qachon database ulanish satrini Git yoki mijoz kodiga kiritmang.

### Pilot chat media and notifications

Images and voice messages are stored in Neon as pilot-sized database records (maximum 512 KiB per uploaded item). Images up to 12 MiB are compressed in the browser; voice recordings are limited to 30 seconds and 512 KiB. Browser recording formats and push support vary by device. Database storage and egress costs grow with usage; use object storage, quotas, retention policies and moderation before scaling.

Browser push requires HTTPS, user permission and Vercel environment variables `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (a contact `mailto:` URL). Generate a VAPID key pair securely using the installed `web-push` tooling; keep the private key secret. iOS web push requires an installed Home Screen web app on supported versions. Telegram linking requires `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` (without @), and a strong `TELEGRAM_WEBHOOK_SECRET`. Configure those securely in the deployment, then run `node scripts/setup-telegram-webhook.mjs` with the same token and secret and `APP_URL` set to the HTTPS production origin in a secure local environment. Do not commit or share secrets. Redeploy after changing environment variables.

Delivery is best effort, not queued or guaranteed; offline devices, browser settings, gateway failures or serverless execution limits can prevent delivery. This pilot has no rate limiting, verified identity, abuse controls, durable notification retry or tested production migration. Existing Supabase data has not been migrated; retain it until a verified migration and integration tests are complete. Test with two distinct users, devices, notification permissions, Telegram linking, media playback and live Neon before relying on these features.
