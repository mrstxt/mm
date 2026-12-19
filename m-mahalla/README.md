# Mening mahallam — yordam doimo yoningizda

Mahalla ijtimoiy platformasi va ikki tilli aqlli yordamchi «Mahalla AI» (Open Data Challenge 2026).
Loyihaning to'liq konsepsiysi: [`docs/Mening_mahallam.pdf`](docs/Mening_mahallam.pdf). YAQIN AI yo'riqnomasi chatda semantik mavzu aniqlash va faqat tekshirilgan katalog kartalarini ko'rsatish uchun tatbiq etilgan.

## Nima qiladi

| Bo'lim | Tavsif |
| --- | --- |
| **Bosh** | Mahalla tanlash, UZ/RU, tezkor amallar («Menga yordam kerak», «Yordam bera olaman», «Yo'l topish»), 7 ta yordam yo'nalishi, e'lonlar, test ariza |
| **Xizmatlar** | 7 kategoriya bo'yicha xizmatlar katalogi: kim uchun, shartlar, hujjatlar, manba (My.gov.uz №1017, Baraka, Inson, Lex.uz) va tekshirilgan sana |
| **Karta** | Leaflet + OpenStreetMap: muassasalar, to'siqlar va qo'shni so'rovlari qatlamlari, ro'yxat rejimi, kirish/pandus ma'lumoti, holat belgilari (Tasdiqlangan / Fuqaro xabar qildi / Ma'lumot yo'q) |
| **Yo'l-yo'lakay** | Qo'shni yordamining 5 bosqichli oqimi: yaratish → koordinator tekshiruvi → yo'l bo'yicha qidiruv (18 vs 22 daqiqa) → kelishuv → yakunlash |
| **Mahalla AI** | RU/UZ savollarini `benefit_1017`, `inson`, `status` mavzulariga ajratadi; tekshirilgan xizmat kartalari va rasmiy havolalar ko'rsatiladi. API kaliti bo'lmasa, mahalliy zaxira klassifikator ishlaydi. |
| **Profil** | Mening rejam, arizalar, saqlangan manzillar, katta shrift, Telegram kirish |
| **Kabinet** | Mahalla/district uchun demo hisobot: 20 daqiqalik piyoda yayilish, muammolar, rollar |

## Texnologiyalar

- **Next.js 15** (App Router, TypeScript) — mobilga mos, Telegram WebApp SDK ulangan
- **Tailwind CSS** — ko'k-biroq paleta, oltin naqshli pastki navigatsiya
- **Leaflet + OpenStreetMap** — xarita va qatlamslar
- **Telegram Mini App** — `telegram-web-app.js`, haptik javob, tema ranglari (oddiy brauzerda ham ishlaydi)
- **PWA belgilari** — `manifest.webmanifest`, standalone rejim

## Repozitoriya tuzilishi

- `m-mahalla/` — platformaning o'zi (ushbu Next.js ilovasi)
- `agent/` — Mahalla AI (YAQIN) materiallari va testlari

Vercel loyihasida **Root Directory** = `m-mahalla` so'langan.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

### Mahalla AI ulanishi

Chat zaxira rejimida ishlashi uchun tashqi kalit kerak emas. Semantik mavzu aniqlashni yoqish uchun server muhitiga OpenAI kalitini qo'shing (kalitni hech qachon brauzer kodiga joylamang):

```bash
OPENAI_API_KEY=your-server-side-secret
# ixtiyoriy; standart model: gpt-5-mini
OPENAI_MODEL=gpt-5-mini
```

Ilova faqat qisqa savol matnini (ko'pi bilan 400 belgi) serverga uzatadi. Model ruxsat etilgan mavzu kodlarini qaytaradi; javob matni va havolalar mahalliy katalogdan olinadi. Kalit bo'lmasa yoki model/API ishlamasa, kichik mahalliy matcher ishlaydi. Foydalanuvchilardan pasport, diagnoz yoki aniq manzil yubormaslik so'raladi.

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
