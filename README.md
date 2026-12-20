# Mening mahallam

Qo‘shni xizmatlarini solishtirish, eko/xayriya va pandusli nuqtalarni xaritada ko‘rish uchun ikki tilli pilot MVP.

## Farqi

Raqamli Mahalla, My IHMA va Xalq Nazorati o‘rnini bosadigan davlat tizimi emas: bu loyiha qo‘shnilar xizmatlari va mahalliy eko/xayriya hamda kirish qulayligi ma’lumotlarini bir joyda ko‘rsatishga qaratilgan mustaqil prototip. Ushbu ilovalar bilan integratsiya qilinmagan.

## Ochiq ma’lumotlar

- [`mahallas.json`](m-mahalla/public/data/mahallas.json): 5 ta mahalla.
- [`points.geojson`](m-mahalla/public/data/points.geojson): 6 ta xarita nuqtasi, xaritadan yuklab olish mumkin.
- [`services.json`](m-mahalla/public/data/services.json): 4 ta namuna ijrochi.
- [`requests.json`](m-mahalla/public/data/requests.json): 3 ta namuna so‘rov.

Barcha yozuvlar **demo/pilot**, tekshirilmagan va rasmiy davlat statistikasi emas. Manzil, ish vaqti, pandus, narx va reytinglarga real hayotda tayanmang. So‘rovlar idoralarga yoki koordinatorga yuborilmaydi. Xarita fonida OpenStreetMap va CARTO ishlatiladi.

## Ishga tushirish

Node.js 22.18+ tavsiya etiladi:

```bash
cd m-mahalla
npm install && npm run dev
# Tekshirish:
npm test && npm run build
```

Vercel Root Directory: `m-mahalla`. Jonli demo: https://m-mahallam.vercel.app/ (yangilanishlar deploymentdan so‘ng ko‘rinadi).

## Jamoa (maks. 3 kishi)

1. Ism, rol: __________________
2. Ism, rol: __________________
3. Ism, rol: __________________

Batafsil loyiha hujjati: [`m-mahalla/README.md`](m-mahalla/README.md).
