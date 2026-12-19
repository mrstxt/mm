# agent — Mahalla AI (YAQIN) mustaqil API servisi

Bu papka — mahalla platformasining sun'iy intellekt yordamchisi **Mahalla AI / YAQIN** ning **alohida deploy bo'ladigan** qismi (Vercel `root_directory=agent`).

## Tuzilish

| Fayl | Tavsif |
| --- | --- |
| `api/ask.ts` | `POST /api/ask` — mavzu aniqlash (offline klassifikator + ixtiyoriy OpenAI), rate-limit, maxfiy ma'lumot filtri |
| `api/health.ts` | `GET /api/health` — servis sog'lig'i |
| `lib/yaqin.ts` | `m-mahalla/lib/yaqin.ts` nusxasi (sinxron test bilan nazorat qilinadi) |
| `lib/data.ts` | `m-mahalla/lib/data.ts` nusxasi (sinxron test bilan nazorat qilinadi) |
| `tests/yaqin.test.ts` | YAQIN klassifikator va Lex.uz qidiruv testlari |
| `tests/sync.test.ts` | nusxalar bir xil ekanini tekshiradi |

Testlar `m-mahalla/` ichidan ishga tushadi:

```bash
cd m-mahalla
npm test
```

## Deploy

Vercel loyihasi **`mm-agent`**: `root_directory=agent`, framework o'rnatilmagan (faqat `api/` serverless funksiyalar).

```bash
curl -X POST https://mm-agent-<team>.vercel.app/api/ask \
  -H 'Content-Type: application/json' \
  -d '{"text":"Nafaqa qanday olinadi?"}'
```

## Muhit kalitlari (server tomonida)

```bash
OPENAI_API_KEY=...   # ixtiyoriy; kalit bo'lmasa offline klassifikator ishlaydi
OPENAI_MODEL=gpt-5-mini
```

## Xavfsizlik qoidalari

- Foydalanuvchidan pasport/JShSHIR, tashxis yoki aniq manzil yubormaslik so'raladi — filtr mavjud
- Savol matni 400 belgi bilan cheklanadi; API da so'rovlar limiti bor
- Javob matni va havolalar faqat mahalliy tekshirilgan katalogdan olinadi

## Muhim: sinxronlash

`lib/` fayllari — `m-mahalla/lib/` dan nusxa. `m-mahalla` tomonida o'zgarish bo'lsa,
`npm test` (`sync.test.ts`) xato beradi: yangi nusxalarni `agent/lib/` ga ko'chiring.

