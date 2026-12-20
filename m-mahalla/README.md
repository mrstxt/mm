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
