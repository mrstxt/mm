# Mening mahallam — yordam doimo yoningizda

Mahalla ijtimoiy platformasi (Open Data Challenge 2026).  
Loyihaning to'liq konsepsiysi: [`docs/Mening_mahallam.pdf`](docs/Mening_mahallam.pdf)

## Nima qiladi

| Bo'lim | Tavsif |
| --- | --- |
| **Bosh** | Mahalla tanlash, UZ/RU, tezkor amallar («Menga yordam kerak», «Yordam bera olaman», «Yo'l topish»), 7 ta yordam yo'nalishi, e'lonlar, test ariza |
| **Xizmatlar** | 7 kategoriya bo'yicha xizmatlar katalogi: kim uchun, shartlar, hujjatlar, manba (My.gov.uz №1017, Baraka, Inson, Lex.uz) va tekshirilgan sana |
| **Karta** | Leaflet + OpenStreetMap: muassasalar, to'siqlar va qo'shni so'rovlari qatlamlari, ro'yxat rejimi, kirish/pandus ma'lumoti, holat belgilari (Tasdiqlangan / Fuqaro xabar qildi / Ma'lumot yo'q) |
| **Yo'l-yo'lakay** | Qo'shni yordamining 5 bosqichli oqimi: yaratish → koordinator tekshiruvi → yo'l bo'yicha qidiruv (18 vs 22 daqiqa) → kelishuv → yakunlash |
| **Chat** | Ikki tilli avtomatik yordamchi (demo javoblar) |
| **Profil** | Mening rejam, arizalar, saqlangan manzillar, katta shrift, Telegram kirish |
| **Kabinet** | Mahalla/district uchun demo hisobot: 20 daqiqalik piyoda yayilish, muammolar, rollar |

## Texnologiyalar

- **Next.js 15** (App Router, TypeScript) — mobilga mos, Telegram WebApp SDK ulangan
- **Tailwind CSS** — ko'k-biroq paleta, oltin naqshli pastki navigatsiya
- **Leaflet + OpenStreetMap** — xarita va qatlamslar
- **Telegram Mini App** — `telegram-web-app.js`, haptik javob, tema ranglari (oddiy brauzerda ham ishlaydi)
- **PWA belgilari** — `manifest.webmanifest`, standalone rejim

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Telegram Mini App sifatida

1. Brauzerda ochilganda SDK avtomatik ulanadi (`lib/telegram.ts`).
2. BotFather'ga `/newapp` → manzil: `https://<domen>/`
3. WebApp URL'ni botga qo'ying — ilova Telegram ichida kengayadi, UZ/RU saqlanadi.

## Vercel'ga deploy qilish

1. [vercel.com/new](https://vercel.com/new) → **Import** → `mrstxt/mm` repo'ni tanlang
2. Framework: **Next.js** (avtomatik aniqlanadi) → **Deploy**
3. Keyingi qo'shimcha sozlamalar:
   - **Settings → Domains** — domen qo'shing
   - Telegram Mini App uchun: BotFather'da WebApp URL'ni Vercel domeniga qo'ying
4. Har bir push `main` ga Vercel tomonidan avtomatik qayta deploy qilinadi (Preview + Production).

CLI orqali:

```bash
npx vercel link
npx vercel --prod
```

## Ma'lumotlar

Hozircha **demo ma'lumotlar** (`lib/data.ts`): Yashnobod tumani uchun shartli nuqtalar va xizmatlar.  
Rasmiy manbalar bilan keyingi bosqichda tekshiriladi: Stat.uz, Data.egov.uz, Mahallas.uz, Lex.uz, OpenStreetMap.

## Ustuvorliklar (PDF bo'yicha)

1. ✅ Pilotingiz: tekshirilgan muassasalar, ish vaqti, xizmatga o'tish, bitta to'siq bilan yo'l
2. ⏳ Ko'ngilli yordami: bitta test so'rov, moderator, vaqt hisobi
3. ⏳ District kabineti: yig'indikar ta va o'zotish (demo boshlandi)
4. ⏳ Kengaytirish: yangi hududlar, real hamkorlar, tashqi statuslar
