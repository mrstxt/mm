# Mening mahallam

Qo‘shni xizmatlari, eko/xayriya va pandus nuqtalari uchun ikki tilli pilot MVP.

## Ishga tushirish

```bash
npm install
npm run dev
# production tekshiruvi
npm run build
npm test
```

Node.js 22.18+ tavsiya etiladi (testlar Node TypeScript strip-types funksiyasidan foydalanadi). Next.js 15, TypeScript, React, Tailwind CSS va Leaflet ishlatiladi. Vercel root directory: `m-mahalla`. Demo havolasi: https://m-mahallam.vercel.app/ (deployment holatini Vercel’da alohida tekshiring).

## Ochiq ma’lumotlar

- [`public/data/mahallas.json`](public/data/mahallas.json) — 5 ta namuna mahalla.
- [`public/data/points.geojson`](public/data/points.geojson) — 6 ta GeoJSON nuqtasi: dorixona, poliklinika, bog‘cha, plastik/qog‘oz va kiyim. Xarita ichidan yuklab olinadi.
- [`public/data/services.json`](public/data/services.json) — 4 ta namuna ijrochi.
- [`public/data/requests.json`](public/data/requests.json) — 3 ta namuna so‘rov; vaqtlar shartli.

Fayllar ilovada fetch orqali yuklanadi. Barcha nuqta va ijrochilar **demo/pilot**, tasdiqlanmagan; manzillar, panduslar, ish vaqtlari va reytinglar haqiqiy hayotda foydalanish uchun tekshirilmagan. GeoJSON manbasi `Pilot field demo` — rasmiy statistika yoki OSM obyektlari deb da’vo qilinmaydi. Xarita foni OpenStreetMap / CARTO hissadorlariniki.

## Imkoniyatlar va cheklovlar

Xaritada kategoriya va pandus filtri, bosiladigan nuqtalar, ro‘yxat va GeoJSON yuklash mavjud. Xizmat sahifasida demo ijrochilar narx, masofa, reyting va javob vaqti bo‘yicha saralanadi. Ikki nuqta orasidagi to‘g‘ri chiziq masofasi Haversine formulasi bilan hisoblanadi; u yo‘llar bo‘ylab marshrut yoki pandus xavfsizligini bildirmaydi. Yordam jarayoni va arizalar prototip; real jo‘natish yoki idora bilan integratsiya yo‘q. Vaqt hisoblari demo, real marshrut navigatsiyasi va yo‘l sharoitlari tekshirilmaydi.

## Jamoa

Jamoa a’zolari va rollari loyiha egasi tomonidan to‘ldiriladi (maksimal 3 kishi). Hech qanday shaxsiy yoki maxfiy kalit repozitoriyga kiritilmasligi kerak.

## Telegram Mini App

Ilova oddiy HTTPS veb-sayt sifatida ham, Telegram WebView ichida ham ishlaydi. Telegram SDK yuklangach Mini App `ready()` va `expand()` bilan ishga tushadi; brauzerda Telegram talab qilinmaydi. Mahalliy demo ma’lumotlar brauzer yoki Telegram WebView xotirasida alohida saqlanishi mumkin va ular avtomatik sinxronlanmaydi. Telegram profilidan ko‘rsatiladigan ma’lumot tasdiqlanmagan; undan autentifikatsiya yoki ruxsat berish uchun foydalanmang.

Bot menyusidan ochish uchun:

1. Vercel’dagi production deployment **READY** ekanini va uning ommaviy HTTPS manzilini tekshiring.
2. Telegram’da @BotFather → `/mybots` → kerakli bot → **Bot Settings → Menu Button → Configure menu button** orqali tugma nomini va aynan shu HTTPS manzilni belgilang. Shu tugma Mini App’ni ochadi. Istasangiz @BotFather’dagi Main Mini App sozlamalarida ham shu URL’ni belgilang.
3. Bot chatidagi menyu tugmasi orqali Telegram mobil ilovasida, keyin shu HTTPS manzil orqali telefon brauzerida ochib tekshiring.

Bot tokenini kodga, repozitoriyga yoki chatga yozmang. Oshkor bo‘lgan tokenni @BotFather orqali darhol bekor qilib, yangisini oling. Bu loyiha botga `/start` javobini yuboruvchi serverni sozlamaydi; menyu tugmasi uchun bunday server shart emas. Telegram Mini App foydalanuvchisini keyinchalik autentifikatsiya qilish kerak bo‘lsa, `initData` serverda Telegram talablariga muvofiq tekshirilishi lozim.
