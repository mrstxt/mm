# agent — Mahalla AI (YAQIN) materiallari

Bu papka — mahalla platformasining sun'iy intellekt yordamchisi **Mahalla AI / YAQIN** ga oid materiallarning joyi.

## Bu papkada nima bor

| Fayl | Tavsif |
| --- | --- |
| `tests/yaqin.test.ts` | YAQIN klassifikator va Lex.uz qidiruv testlari (7 ta test) |

Testlarni `m-mahalla/` ichidan ishga tushiring:

```bash
cd m-mahalla
npm test
```

## Ishlaydigan AI kod qayerda?

AI yordamchisi ilova ichida, bitta Next.js ilovasi sifatida ishlaydi (Vercel bitta loyiha sifatida deploy bo'ladi):

- `m-mahalla/lib/yaqin.ts` — semantik mavzu aniqlash (offline klassifikator + ixtiyoriy OpenAI)
- `m-mahalla/app/api/ask/route.ts` — chat API: rate-limit, hujjat hajmi chegarasi, maxfiy ma'lumot filtri
- `m-mahalla/app/chat/page.tsx` — chat interfeysi (karta ko'rinishidagi javoblar, Lex.uz havolasi)

## Muhit kalitlari (server tomonida)

```bash
OPENAI_API_KEY=...   # ixtiyoriy; kalit bo'lmasa offline klassifikator ishlaydi
OPENAI_MODEL=gpt-5-mini
```

## Xavfsizlik qoidalari

- Foydalanuvchidan pasport/JShSHIR, tashxis yoki aniq manzil yubormaslik so'raladi — filtr mavjud
- Savol matni 400 belgi bilan cheklanadi; API da so'rovlar limiti bor
- Javob matni va havolalar faqat mahalliy tekshirilgan katalogdan olinadi
