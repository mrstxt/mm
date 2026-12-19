import type { Bi } from "./i18n";

/* ============================================================
   Demo ma'lumotlar — Yashnobod tumani uchun shartli yozuvlar.
   Manba: jamoaviy demo (Open Data Challenge 2026).
   Rasmiy manbalar bilan keyingi bosqichda tekshiriladi.
   ============================================================ */

export type Layer = "institutions" | "barriers" | "requests";

export type Institution = {
  id: string;
  name: Bi;
  kind: "school" | "kindergarten" | "pharmacy" | "clinic" | "inson" | "mahalla" | "employment";
  coords: [number, number];
  hours: Bi;
  open24?: boolean;
  entrance: "ramp" | "steps" | "flat" | "unknown";
  entranceNote?: Bi;
  status: "confirmed" | "resident" | "none";
  checked: string; // ISO sana
  source: string;
};

export type Barrier = {
  id: string;
  name: Bi;
  kind: "steps" | "curb" | "sidewalk" | "crossing" | "repair";
  coords: [number, number];
  note: Bi;
  status: "confirmed" | "resident" | "none";
  checked: string;
  source: string;
};

export type NeighborRequest = {
  id: string;
  kind: Bi;
  zone: Bi;
  time: Bi;
  author: string;
  coords: [number, number];
  detourMin?: number;
  baseMin?: number;
  viaMin?: number;
};

export type Service = {
  id: string;
  cat: CatId;
  name: Bi;
  forWhom: Bi;
  conditions: Bi;
  where: Bi;
  hours: Bi;
  docs: Bi;
  cost: Bi;
  source: Bi;
  sourceUrl: string;
  checked: string;
  officialUrl?: string;
  appointment?: Bi;
};

export type CatId =
  | "family"
  | "health"
  | "elderly"
  | "disability"
  | "housing"
  | "employment"
  | "mahalla";

export const CATEGORIES: { id: CatId; icon: string }[] = [
  { id: "family", icon: "family" },
  { id: "health", icon: "health" },
  { id: "elderly", icon: "person-cane" },
  { id: "disability", icon: "accessibility" },
  { id: "housing", icon: "house" },
  { id: "employment", icon: "briefcase" },
  { id: "mahalla", icon: "mosque" },
];

export type Executor = {
  id: string;
  cat: CatId;
  name: string;
  verified: boolean;
  pro: boolean;
  dist: string; // "350 m"
  free: Bi; // "Bugun bo'sh"
  jobs: number;
  resp: Bi; // "~7 daqiqa"
  rating: number;
  priceFrom: number; // so'm
};

/* MASTER TASK 4.1 — ijrochi kartalari (demo ma'lumotlar) */
export const EXECUTORS: Executor[] = [
  { id: "e1", cat: "housing", name: "Jasur Toshpo'latov", verified: true, pro: true, dist: "350 m", free: { uz: "Bugun bo'sh", ru: "Свободен сегодня" }, jobs: 128, resp: { uz: "~7 daqiqa", ru: "~7 минут" }, rating: 4.9, priceFrom: 50000 },
  { id: "e2", cat: "housing", name: "Sardor Kimyogar", verified: true, pro: false, dist: "620 m", free: { uz: "Ertaga", ru: "Завтра" }, jobs: 64, resp: { uz: "~15 daqiqa", ru: "~15 минут" }, rating: 4.7, priceFrom: 40000 },
  { id: "e3", cat: "health", name: "Dilnoza Karimova", verified: true, pro: true, dist: "410 m", free: { uz: "Bugun bo'sh", ru: "Свободна сегодня" }, jobs: 212, resp: { uz: "~5 daqiqa", ru: "~5 минут" }, rating: 5.0, priceFrom: 60000 },
  { id: "e4", cat: "health", name: "Shahzoda Ergasheva", verified: false, pro: false, dist: "1,1 km", free: { uz: "Bugun 18:00", ru: "Сегодня 18:00" }, jobs: 37, resp: { uz: "~20 daqiqa", ru: "~20 минут" }, rating: 4.6, priceFrom: 45000 },
  { id: "e5", cat: "elderly", name: "Rustam Qodirov", verified: true, pro: false, dist: "280 m", free: { uz: "Bugun bo'sh", ru: "Свободен сегодня" }, jobs: 91, resp: { uz: "~9 daqiqa", ru: "~9 минут" }, rating: 4.8, priceFrom: 35000 },
  { id: "e6", cat: "disability", name: "Aziz Rahimov", verified: true, pro: true, dist: "540 m", free: { uz: "Ertaga", ru: "Завтра" }, jobs: 76, resp: { uz: "~12 daqiqa", ru: "~12 минут" }, rating: 4.9, priceFrom: 55000 },
  { id: "e7", cat: "family", name: "Nigora Sobirova", verified: true, pro: false, dist: "750 m", free: { uz: "Bugun bo'sh", ru: "Свободна сегодня" }, jobs: 143, resp: { uz: "~8 daqiqa", ru: "~8 минут" }, rating: 4.9, priceFrom: 40000 },
  { id: "e8", cat: "employment", name: "Kamola Abdullayeva", verified: false, pro: false, dist: "1,4 km", free: { uz: "Hafta ichida", ru: "На этой неделе" }, jobs: 29, resp: { uz: "~30 daqiqa", ru: "~30 минут" }, rating: 4.5, priceFrom: 30000 },
  { id: "e9", cat: "mahalla", name: "Otabek Mahallayev", verified: true, pro: true, dist: "190 m", free: { uz: "Bugun bo'sh", ru: "Свободен сегодня" }, jobs: 310, resp: { uz: "~4 daqiqa", ru: "~4 минуты" }, rating: 5.0, priceFrom: 0 },
];

export type Mahalla = { id: string; name: Bi; district: Bi };

export const MAHALLAS: Mahalla[] = [
  { id: "yangi-shahar", name: { uz: "Yangi shahar", ru: "Новый город" }, district: { uz: "Yashnobod tumani", ru: "Яшнабадский район" } },
  { id: "bunyodkor", name: { uz: "Bunyodkor", ru: "Бунёдкор" }, district: { uz: "Yashnobod tumani", ru: "Яшнабадский район" } },
  { id: "do'stlik", name: { uz: "Do'stlik", ru: "Дўстлик" }, district: { uz: "Yashnobod tumani", ru: "Яшнабадский район" } },
  { id: "farhod", name: { uz: "Farhod", ru: "Фархад" }, district: { uz: "Yashnobod tumani", ru: "Яшнабадский район" } },
  { id: "salar", name: { uz: "Salar", ru: "Салар" }, district: { uz: "Yashnobod tumani", ru: "Яшнабадский район" } },
];

/* ---------------- Xizmatlar katalogi ---------------- */

export const SERVICES: Service[] = [
  {
    id: "child-benefit-1017",
    cat: "family",
    name: { uz: "Bolaga nafaqa yoki moddiy yordam (xizmat №1017)", ru: "Детское пособие или материальная помощь (услуга №1017)" },
    forWhom: { uz: "Kamta'minlangan oilalar, ishsiz oila boshqaruvchilari", ru: "Малообеспеченные семьи, неработающие главы семей" },
    conditions: { uz: "Shartlarni My.gov.uz saytida tekshiring. Qaror qabul qiluvchi — idora.", ru: "Условия проверяйте на My.gov.uz. Решение принимает ведомство." },
    where: { uz: "My.gov.uz — rasmiy onlayn ariza", ru: "My.gov.uz — официальная онлайн-заявка" },
    hours: { uz: "24/7 (onlayn)", ru: "24/7 (онлайн)" },
    docs: { uz: "Pasport, oila tarkibi, daromad haqida ma'lumotnoma (tizim so'raydi)", ru: "Паспорт, состав семьи, справка о доходах (запрашивает система)" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "My.gov.uz, xizmat №1017", ru: "My.gov.uz, услуга №1017" },
    sourceUrl: "https://my.gov.uz/ru/service/1017",
    checked: "2026-12-19",
    officialUrl: "https://my.gov.uz/ru/service/1017",
  },
  {
    id: "baraka-social",
    cat: "family",
    name: { uz: "Baraka — ijtimoiy xizmatlar uchun ariza", ru: "Baraka — заявление на социальные услуги" },
    forWhom: { uz: "Ijtimoiy yordamga muhtoj fuqarolar", ru: "Граждане, нуждающиеся в социальной помощи" },
    conditions: { uz: "80 dan ortiq xizmat turlari. Statusni ilovada kuzatasiz.", ru: "Более 80 видов услуг. Статус отслеживается в приложении." },
    where: { uz: "Baraka ilovasi / sayti", ru: "Приложение / сайт Baraka" },
    hours: { uz: "24/7 (onlayn)", ru: "24/7 (онлайн)" },
    docs: { uz: "Pasport yoki ID karta ma'lumotlari", ru: "Данные паспорта или ID-карты" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Baraka, savol-javoblar", ru: "Baraka, вопросы и ответы" },
    sourceUrl: "https://baraka.gov.uz/",
    checked: "2026-12-19",
    officialUrl: "https://baraka.gov.uz/",
  },
  {
    id: "inson-center",
    cat: "family",
    name: { uz: "«Inson» markaziga murojaat", ru: "Обращение в центр «Инсон»" },
    forWhom: { uz: "Murakkab vaziyatdagi oilalar, mehnat muhojirlari oilalari", ru: "Семьи в сложной ситуации, семьи трудовых мигрантов" },
    conditions: { uz: "Ijtimoiy soprovojdeniye, maslahat, ko'nikmalarni o'qitish", ru: "Социальное сопровождение, консультации, обучение навыкам" },
    where: { uz: "Yashnobod tumanidagi «Inson» markazi", ru: "Центр «Инсон» в Яшнабадском районе" },
    hours: { uz: "Dush–Jum 09:00–18:00 (tekshirilgan sana bilan)", ru: "Пн–Пт 09:00–18:00 (с датой проверки)" },
    docs: { uz: "Pasport", ru: "Паспорт" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Ijtimoiy himoya agentligi — «Inson» markazlari", ru: "Агентство соцзащиты — центры «Инсон»" },
    sourceUrl: "https://nihma.uz/oi/inson-centers/locations",
    checked: "2026-12-19",
    appointment: { uz: "Oldindan yozilish shart emas, navbat bor", ru: "Предварительная запись необязательна, есть очередь" },
  },
  {
    id: "pharmacy-order",
    cat: "health",
    name: { uz: "Dorixonadan buyurtmani olib ketish", ru: "Получение заказа в аптеке" },
    forWhom: { uz: "Dori olib ketib bo'lmaydigan qarilar va nogironligi borlar", ru: "Пожилые и люди с инвалидностью, которым сложно забрать лекарства" },
    conditions: { uz: "Apteka boshqa shaxsning olib ketishiga ruxsat berishini tekshiring", ru: "Проверьте, разрешает ли аптека получение другим лицом" },
    where: { uz: "Yashnobod tumanidagi dorixonalar", ru: "Аптеки Яшнабадского района" },
    hours: { uz: "Dorixona grafigiga qarab", ru: "По графику аптеки" },
    docs: { uz: "Buyurtma raqami", ru: "Номер заказа" },
    cost: { uz: "Buyurtma bo'yicha", ru: "По заказу" },
    source: { uz: "Apteka qoidalari — har biri alohida tekshiriladi", ru: "Правила аптеки — проверяются индивидуально" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "polyclinic",
    cat: "health",
    name: { uz: "Poliklinikaga navbat va mutaxassis qabuli", ru: "Приём в поликлинике и очередь к специалисту" },
    forWhom: { uz: "Barcha fuqarolar", ru: "Все граждане" },
    conditions: { uz: "Ro'yxatdan o'tgan poliklinika bo'yicha", ru: "По закреплённой поликлинике" },
    where: { uz: "Yashnobod tuman poliklinikasi", ru: "Поликлиника Яшнабадского района" },
    hours: { uz: "Dush–Shan 08:00–20:00", ru: "Пн–Сб 08:00–20:00" },
    docs: { uz: "Tibbiy sug'urta polisi / pasport", ru: "Полис медстрахования / паспорт" },
    cost: { uz: "Davlat poliklinikasida bepul", ru: "В государственной поликлинике бесплатно" },
    source: { uz: "Sog'liqni saqlash vazirligi ma'lumotlari", ru: "Данные Минздрава" },
    sourceUrl: "https://my.gov.uz/",
    checked: "2026-12-19",
  },
  {
    id: "home-care",
    cat: "elderly",
    name: { uz: "Uyda parvarish va g'amxo'rlik xizmati", ru: "Уход и забота на дому" },
    forWhom: { uz: "Yolg'iz yashovchi qarilar, uyi ketib bo'lmaydiganlar", ru: "Пожилые, живущие одинокие, маломобильные" },
    conditions: { uz: "Mahalla va tuman ijtimoiy xizmati birga baholaydi", ru: "Оценка совместно с махаллёй и районной соцслужбой" },
    where: { uz: "Mahalla orqali so'rov", ru: "Запрос через махаллю" },
    hours: { uz: "Kelishuv bo'yicha", ru: "По договорённости" },
    docs: { uz: "Pasport, tibbiy ko'rsatma (ixtiyoriy)", ru: "Паспорт, медпоказание (по желанию)" },
    cost: { uz: "Davlat xizmati — bepul", ru: "Госуслуга — бесплатно" },
    source: { uz: "Ijtimoiy xizmatlar to'g'risidagi qonun hujjatlari (Lex.uz)", ru: "Нормативные акты о соцуслугах (Lex.uz)" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "companion",
    cat: "disability",
    name: { uz: "Hamrohlik — markazgacha kuzatib borish", ru: "Сопровождение — подвезти до центра" },
    forWhom: { uz: "Nogironligi bor, mustaqil yura olmaydiganlar", ru: "Люди с инвалидностью, неспособные передвигаться самостоятельно" },
    conditions: { uz: "Volonter yoki koordinator bilan kelishiladi", ru: "Согласуется с волонтёром или координатором" },
    where: { uz: "«Yo'l-yo'lakay» bo'limi orqali", ru: "Через раздел «Yo'l-yo'lakay»" },
    hours: { uz: "So'rov vaqtiga qarab", ru: "По времени запроса" },
    docs: { uz: "Hujjat talab qilinmaydi", ru: "Документы не требуются" },
    cost: { uz: "Bepul, ko'ngilli", ru: "Бесплатно, добровольно" },
    source: { uz: "Loyiha qoidalari — koordinator tasdiqlaydi", ru: "Правила проекта — подтверждает координатор" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "ramp-check",
    cat: "disability",
    name: { uz: "Bepul yo'l va kirish tekshiruvi (pandus, eshik)", ru: "Проверка доступного входа и пути (пандус, дверь)" },
    forWhom: { uz: "Aravachada yurganlar, katta yuk ko'taruvchilar", ru: "Колясочники, люди с крупным грузом" },
    conditions: { uz: "Manzil bo'yicha kirish xususiyatlarini ko'rasiz", ru: "Видите особенности входа по адресу" },
    where: { uz: "Kartadagi muassasa kartochkasi", ru: "Карточка учреждения на карте" },
    hours: { uz: "Ma'lumot o'rganish — 24/7", ru: "Просмотр информации — 24/7" },
    docs: { uz: "—", ru: "—" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Loyiha ma'lumotlari + fuqaro belgilari (tekshiruvdan o'tguncha)", ru: "Данные проекта + отметки жителей (до проверки)" },
    sourceUrl: "https://www.openstreetmap.org/",
    checked: "2026-12-19",
  },
  {
    id: "elder-help",
    cat: "elderly",
    name: { uz: "Qariga yordam — yo'l-yo'lakay so'rov", ru: "Помощь пожилому — просьба по пути" },
    forWhom: { uz: "Yordam so'raydigan qarilar va ularning qo'shnilari", ru: "Пожилые, просящие помощи, и их соседи" },
    conditions: { uz: "Koordinator xavfli vazifalarni rad etadi", ru: "Координатор отклоняет опасные задания" },
    where: { uz: "«Yo'l-yo'lakay» bo'limi", ru: "Раздел «Yo'l-yo'lakay»" },
    hours: { uz: "So'rov vaqtiga qarab", ru: "По времени запроса" },
    docs: { uz: "Hujjat talab qilinmaydi", ru: "Документы не требуются" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Loyiha qoidalari", ru: "Правила проекта" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "rent-subsidy",
    cat: "housing",
    name: { uz: "Ijtimoiy ijara va uy-joy yordami", ru: "Социальная аренда и жилищная помощь" },
    forWhom: { uz: "Uy-joyga muhtoj oilalar", ru: "Семьи, нуждающиеся в жилье" },
    conditions: { uz: "Shartlar har bir hudud uchun farq qiladi — tekshiring", ru: "Условия различаются по районам — проверяйте" },
    where: { uz: "Mahalla va hokimiyat orqali", ru: "Через махаллю и хокимият" },
    hours: { uz: "Qabul grafigi bo'yicha", ru: "По графику приёма" },
    docs: { uz: "Daromad, oila tarkibi haqida ma'lumot", ru: "Сведения о доходах, составе семьи" },
    cost: { uz: "Arizaga qarab", ru: "В зависимости от заявления" },
    source: { uz: "Mahalliy me'yoriy hujjatlar (Lex.uz)", ru: "Местные нормативные акты (Lex.uz)" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "job-center",
    cat: "employment",
    name: { uz: "Bandlik markazi — ishga joylashish", ru: "Центр занятости — трудоустройство" },
    forWhom: { uz: "Izlayotganlar, ishsiz qolganlar", ru: "Ищущие работу, потерявшие работу" },
    conditions: { uz: "Ko'nikma o'quvlari va vakansiyalar ro'yxati", ru: "Обучение навыкам и список вакансий" },
    where: { uz: "Yashnobod tuman bandlik markazi", ru: "Районный центр занятости Яшнабада" },
    hours: { uz: "Dush–Jum 09:00–18:00", ru: "Пн–Пт 09:00–18:00" },
    docs: { uz: "Pasport, diplom nusxalari", ru: "Паспорт, копии дипломов" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Bandlik agentligi ma'lumotlari", ru: "Данные агентства по занятости" },
    sourceUrl: "https://my.gov.uz/",
    checked: "2026-12-19",
  },
  {
    id: "ishvaqt",
    cat: "employment",
    name: { uz: "ISHVAQT — oilaga mos ish vaqti", ru: "ISHVAQT — работа, совместимая с семьёй" },
    forWhom: { uz: "Bolasi bor, ish kerak bo'lgan oilalar", ru: "Семьи с детьми, которым нужна работа" },
    conditions: { uz: "Bo'sh soatlarni va yo'l vaqtini kiriting — smenalar tanlanadi", ru: "Укажите свободное время и дорогу — подбираются смены" },
    where: { uz: "Loyiha bo'limi (demo)", ru: "Раздел проекта (демо)" },
    hours: { uz: "24/7 (onlayn hisob)", ru: "24/7 (онлайн-расчёт)" },
    docs: { uz: "—", ru: "—" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Demo hisob — ma'lumotlar manbasi kerak", ru: "Демо-расчёт — нужен источник данных" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "mahalla-appeal",
    cat: "mahalla",
    name: { uz: "Mahallaga murojaat yozish", ru: "Написать обращение в махаллю" },
    forWhom: { uz: "Mahalla hududidagi barcha fuqarolar", ru: "Все граждане территории махалли" },
    conditions: { uz: "Mahalla xodimi ko'rib chiqadi va javob beradi", ru: "Сотрудник махалли рассмотрит и ответит" },
    where: { uz: "Mahalla ofisi yoki onlayn", ru: "Офис махалли или онлайн" },
    hours: { uz: "Dush–Jum 09:00–18:00", ru: "Пн–Пт 09:00–18:00" },
    docs: { uz: "Pasport (ofisda)", ru: "Паспорт (в офисе)" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Mahalla faoliyati to'g'risidagi hujjatlar", ru: "Документы о деятельности махалли" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
  {
    id: "announcements",
    cat: "mahalla",
    name: { uz: "E'lonlar va so'rovnoma ishtiroki", ru: "Объявления и участие в опросах" },
    forWhom: { uz: "Mahalla aholisi", ru: "Жители махалли" },
    conditions: { uz: "E'lonlarni ko'rasiz, so'rovnomada qatnashasiz", ru: "Просматриваете объявления, участвуете в опросах" },
    where: { uz: "Bosh sahifa — «Mahalla e'lonlari»", ru: "Главная — «Объявления махалли»" },
    hours: { uz: "24/7", ru: "24/7" },
    docs: { uz: "—", ru: "—" },
    cost: { uz: "Bepul", ru: "Бесплатно" },
    source: { uz: "Mahalla xabarnomalari (demo)", ru: "Новости махалли (демо)" },
    sourceUrl: "https://lex.uz/",
    checked: "2026-12-19",
  },
];

/* ---------------- Xarita ma'lumotlari (Yashnobod) ---------------- */

export const INSTITUTIONS: Institution[] = [
  {
    id: "sch-33",
    name: { uz: "33-maktab", ru: "Школа №33" },
    kind: "school",
    coords: [41.3165, 69.274],
    hours: { uz: "Dush–Jum 08:00–18:00", ru: "Пн–Пт 08:00–18:00" },
    entrance: "flat",
    entranceNote: { uz: "Keng kirish, pog'ona yo'q", ru: "Широкий вход, ступеней нет" },
    status: "confirmed",
    checked: "2026-11-30",
    source: "Ochiq manba + maydon tekshiruvi",
  },
  {
    id: "kg-12",
    name: { uz: "12-bog'cha", ru: "Детский сад №12" },
    kind: "kindergarten",
    coords: [41.3205, 69.2815],
    hours: { uz: "Dush–Jum 07:30–19:00", ru: "Пн–Пт 07:30–19:00" },
    entrance: "steps",
    entranceNote: { uz: "Kirishda 3 ta pog'ona, pandus yo'q", ru: "У входа 3 ступени, пандуса нет" },
    status: "confirmed",
    checked: "2026-12-02",
    source: "Maydon tekshiruvi",
  },
  {
    id: "ph-1",
    name: { uz: "Dorixona «Shifo»", ru: "Аптека «Шифо»" },
    kind: "pharmacy",
    coords: [41.314, 69.2775],
    hours: { uz: "Kun bo'yi ochiq", ru: "Круглосуточно" },
    open24: true,
    entrance: "steps",
    entranceNote: { uz: "2 ta pog'ona, kechqurun yorug'lik yo'q", ru: "2 ступени, вечером нет освещения" },
    status: "confirmed",
    checked: "2026-12-10",
    source: "Maydon tekshiruvi",
  },
  {
    id: "poly-1",
    name: { uz: "15-son poliklinika", ru: "Поликлиника №15" },
    kind: "clinic",
    coords: [41.3245, 69.2705],
    hours: { uz: "Dush–Shan 08:00–20:00", ru: "Пн–Сб 08:00–20:00" },
    entrance: "ramp",
    entranceNote: { uz: "Pandus bor, eshik kengligi tekshirilmagan", ru: "Пандус есть, ширина двери не проверена" },
    status: "resident",
    checked: "2026-12-05",
    source: "Fuqaro xabari — moderator tekshiradi",
  },
  {
    id: "inson-1",
    name: { uz: "«Inson» markazi (Yashnobod)", ru: "Центр «Инсон» (Яшнабад)" },
    kind: "inson",
    coords: [41.329, 69.287],
    hours: { uz: "Dush–Jum 09:00–18:00", ru: "Пн–Пт 09:00–18:00" },
    entrance: "ramp",
    entranceNote: { uz: "Pandus va ko'nglik bo'yicha lift", ru: "Пандус и лифт по необходимости" },
    status: "confirmed",
    checked: "2026-12-01",
    source: "Ijtimoiy himoya agentligi",
  },
  {
    id: "mahalla-1",
    name: { uz: "Mahalla ofisi «Yangi shahar»", ru: "Офис махалли «Янги шахар»" },
    kind: "mahalla",
    coords: [41.3115, 69.2685],
    hours: { uz: "Dush–Jum 09:00–18:00", ru: "Пн–Пт 09:00–18:00" },
    entrance: "flat",
    entranceNote: { uz: "Pog'onasiz kirish", ru: "Вход без ступеней" },
    status: "confirmed",
    checked: "2026-11-28",
    source: "Mahalla ma'lumotlari",
  },
  {
    id: "job-1",
    name: { uz: "Bandlik markazi (Yashnobod)", ru: "Центр занятости (Яшнабад)" },
    kind: "employment",
    coords: [41.3075, 69.2845],
    hours: { uz: "Dush–Jum 09:00–18:00", ru: "Пн–Пт 09:00–18:00" },
    entrance: "unknown",
    entranceNote: { uz: "Kirish xususiyati noma'lum", ru: "Особенности входа неизвестны" },
    status: "none",
    checked: "2026-10-15",
    source: "Ma'lumot yig'ilgan",
  },
];

export const BARRIERS: Barrier[] = [
  {
    id: "b-kg12-steps",
    name: { uz: "Pog'ona — 12-bog'cha kirishi", ru: "Ступени — вход в сад №12" },
    kind: "steps",
    coords: [41.3207, 69.2817],
    note: { uz: "3 pog'ona, aravacha uchun to'siq", ru: "3 ступени — преграда для коляски" },
    status: "confirmed",
    checked: "2026-12-02",
    source: "Maydon tekshiruvi",
  },
  {
    id: "b-ph1-curb",
    name: { uz: "Baland bordur — «Shifo» oldi", ru: "Высокий бордюр — у «Шифо»" },
    kind: "curb",
    coords: [41.3142, 69.2777],
    note: { uz: "Bordur balandligi ~18 sm, xavfsiz o'tish yo'q", ru: "Высота бордюра ~18 см, безопасного перехода нет" },
    status: "confirmed",
    checked: "2026-12-10",
    source: "Maydon tekshiruvi",
  },
  {
    id: "b-sidewalk-1",
    name: { uz: "Buzilgan piyodayo'l", ru: "Разрушенный тротуар" },
    kind: "sidewalk",
    coords: [41.3178, 69.276],
    note: { uz: "Ta'mir, qisqa yo'l yopilgan", ru: "Ремонт, короткий путь закрыт" },
    status: "resident",
    checked: "2026-12-15",
    source: "Fuqaro xabari — tekshirilmagan",
  },
  {
    id: "b-crossing-1",
    name: { uz: "Chiroqsiz o'tish joyi", ru: "Пешеходный переход без света" },
    kind: "crossing",
    coords: [41.3105, 69.2805],
    note: { uz: "Kechqurun ko'rinmasligi mumkin", ru: "Вечером может быть плохо видно" },
    status: "none",
    checked: "2026-11-20",
    source: "Ma'lumot yig'ilgan",
  },
];

export const NEIGHBOR_REQUESTS: NeighborRequest[] = [
  {
    id: "r-pharmacy",
    author: "Dilshod Rahimov",
    kind: { uz: "Dorixonadan buyurtma olib kelish", ru: "Забрать заказ из аптеки" },
    zone: { uz: "Yangi shahar markazi", ru: "Центр Янги шахара" },
    time: { uz: "Bugun 18:00–20:00", ru: "Сегодня 18:00–20:00" },
    coords: [41.3155, 69.2765],
    baseMin: 18,
    viaMin: 22,
    detourMin: 4,
  },
  {
    id: "r-clothes",
    author: "Malika Yusupova",
    kind: { uz: "Bolalar kiyimini topshirish (yig'ish punkti)", ru: "Передать детскую одежду (пункт сбора)" },
    zone: { uz: "Bunyodkor", ru: "Бунёдкор" },
    time: { uz: "Ertaga 10:00–13:00", ru: "Завтра 10:00–13:00" },
    coords: [41.323, 69.279],
    baseMin: 12,
    viaMin: 15,
    detourMin: 3,
  },
  {
    id: "r-escort",
    author: "Aziz Karimov",
    kind: { uz: "«Inson» markazigacha hamrohlik", ru: "Сопровождение до центра «Инсон»" },
    zone: { uz: "Salar", ru: "Салар" },
    time: { uz: "Bugun 14:00–16:00", ru: "Сегодня 14:00–16:00" },
    coords: [41.3275, 69.285],
    baseMin: 20,
    viaMin: 24,
    detourMin: 4,
  },
];

export const ANNOUNCEMENTS: { id: string; title: Bi; text: Bi; date: string }[] = [
  {
    id: "a1",
    title: { uz: "Suv ta'minotida texnik ishlar", ru: "Технические работы водоснабжения" },
    text: { uz: "21-dekabr 10:00–15:00 gacha ko'cha bo'ylab suv o'chiriladi.", ru: "21 декабря с 10:00 до 15:00 вода отключится по улице." },
    date: "2026-12-19",
  },
  {
    id: "a2",
    title: { uz: "Qishki yordam ro'yxati", ru: "Зимняя помощь — список" },
    text: { uz: "Kamta'minlangan oilalar uchun oziq-ovqat paketlari tarqatiladi. Ariza — mahalla ofisida.", ru: "Для малообеспеченных семей раздаются продовольственные наборы. Заявка — в офисе махалли." },
    date: "2026-12-18",
  },
  {
    id: "a3",
    title: { uz: "Volonterlar yig'ilishi", ru: "Собрание волонтёров" },
    text: { uz: "22-dekabr 17:00 — mahalla ofisida «Yo'l-yo'lakay» koordinatorlari bilan uchrashuv.", ru: "22 декабря 17:00 — встреча с координаторами «Yo'l-yo'lakay» в офисе махалли." },
    date: "2026-12-17",
  },
];

/* Yordam turlari — «Yo'l-yo'lakay» uchun */
export const HELP_KINDS: { id: string; label: Bi; icon: string }[] = [
  { id: "pharmacy", label: { uz: "Dorixonadan buyurtma", ru: "Заказ из аптеки" }, icon: "pill" },
  { id: "clothes", label: { uz: "Kiyim topshirish", ru: "Передать одежду" }, icon: "shirt" },
  { id: "companion", label: { uz: "Hamrohlik", ru: "Сопровождение" }, icon: "walk" },
  { id: "groceries", label: { uz: "Xarajat tashish", ru: "Донести покупки" }, icon: "cart" },
  { id: "visit", label: { uz: "Markazga tashrif", ru: "Визит в центр" }, icon: "landmark" },
];

export const TRANSPORTS: { id: string; label: Bi }[] = [
  { id: "foot", label: { uz: "Piyoda", ru: "Пешком" } },
  { id: "bus", label: { uz: "Avtobus", ru: "Автобус" } },
  { id: "metro", label: { uz: "Metro", ru: "Метро" } },
  { id: "car", label: { uz: "Avtomobil", ru: "Автомобиль" } },
];

/* ============================================================
   Oila a'zolari — "Mening oilam" bo'limi
   ============================================================ */

export type FamilyMember = {
  id: string;
  name: string;
  relation: Bi;   // Bi: {uz, ru}
  age: number;
  color: string;  // avatar gradient boshi
  color2: string; // avatar gradient oxiri
};

export const FAMILY: FamilyMember[] = [
  {
    id: "gulyova",
    name: "Gulchekhra Gulyova",
    relation: { uz: "Ota", ru: "Отец" },
    age: 62,
    color: "#4a90d9",
    color2: "#1b5e9e",
  },
  {
    id: "gulyova-w",
    name: "Dilfuza Gulyova",
    relation: { uz: "Ona", ru: "Мать" },
    age: 58,
    color: "#e8758a",
    color2: "#b23f56",
  },
  {
    id: "ismoilov",
    name: "Sanjar Ismoilov",
    relation: { uz: "Turmush o'rtog'i", ru: "Супруг(а)" },
    age: 34,
    color: "#34a853",
    color2: "#1e7a3a",
  },
  {
    id: "ismoilova",
    name: "Mehriniso Ismoilova",
    relation: { uz: "Qiz", ru: "Дочь" },
    age: 12,
    color: "#8e6fc7",
    color2: "#5f459b",
  },
  {
    id: "ismoilov-s",
    name: "Sardor Ismoilov",
    relation: { uz: "O'g'il", ru: "Сын" },
    age: 9,
    color: "#f5a623",
    color2: "#c47d0a",
  },
];
