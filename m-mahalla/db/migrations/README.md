# Neon migratsiyalari

Deploydan oldin Neon SQL Editor yoki psql orqali avval `001_init.sql`, so‘ng `002_foreign_keys.sql`ni tegishli bazada bajaring. Avval zaxira oling va staging nusxada tekshiring. Runtime DDL yo‘q: migratsiya bajarilmasa profil/chat 503 qaytaradi. Fayllar qayta bajarilishi mumkin.

002 FK'larni `NOT VALID` bilan qo‘shadi: yangi yozuvlar tekshiriladi, mavjud yetim yozuvlar o‘chirilmaydi. Har bir FK uchun orphan yozuvlarni tekshirib, maxfiylik va tiklash siyosatiga muvofiq hal qiling; keyin `ALTER TABLE ... VALIDATE CONSTRAINT ...` bilan har birini alohida tasdiqlang. Recipient uchun SET NULL ishlatmang: bu shaxsiy xabarni guruh xabariga aylantiradi. Bu fayllar Supabase ma’lumotlarini ko‘chirmaydi.
