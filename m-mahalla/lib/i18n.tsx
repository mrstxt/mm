"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Lang = "uz" | "ru";

/**
 lug'at: kalit -> [uz, ru]
 Ikkala til doim yonma-yon — yangi matn qo'shishda ikkala nusxani birga ko'rish oson.
*/
const dict = {
  "app.name": ["Mening mahallam", "Моя махалля"],
  "app.tagline": ["Yordam doimo yoningizda", "Помощь всегда рядом"],

  "nav.home": ["Bosh", "Главная"],
  "nav.services": ["Xizmatlar", "Услуги"],
  "nav.map": ["Karta", "Карта"],
  "nav.chat": ["Chat", "Чат"],
  "nav.profile": ["Profil", "Профиль"],

  "common.back": ["Orqaga", "Назад"],
  "common.next": ["Keyingi", "Далее"],
  "common.close": ["Yopish", "Закрыть"],
  "common.save": ["Saqlash", "Сохранить"],
  "common.cancel": ["Bekor qilish", "Отмена"],
  "common.search": ["Qidirish", "Поиск"],
  "common.list": ["Ro'yxat", "Список"],
  "common.map": ["Karta", "Карта"],
  "common.demo": ["Demo ma'lumotlar", "Демоданные"],
  "common.done": ["Tayyor", "Готово"],
  "common.add": ["Qo'shish", "Добавить"],
  "common.optional": ["ixtiyoriy", "необязательно"],

  "home.chooseMahalla": ["Mahallangizni tanlang", "Выберите свою махаллю"],
  "home.mahalla": ["Mahalla", "Махалля"],
  "home.district": ["Tuman", "Район"],
  "home.greeting": ["Bugun nima kerak?", "Что вам нужно сегодня?"],
  "home.helpNeed": ["Menga yordam kerak", "Мне нужна помощь"],
  "ob.skip": ["O'tkazib yuborish", "Пропустить"],
  "ob.next": ["Keyingisi", "Далее"],
  "ob.start": ["Boshlash", "Начать"],
  "ob.1.title": ["Yaqin yordamni top", "Найдите помощь рядом"],
  "ob.1.sub": [
    "Demo xizmatlar va xarita nuqtalarini bir joyda ko‘ring",
    "Демо-услуги и точки на карте в одном месте",
  ],
  "ob.2.title": ["Ijrochilarni solishtiring", "Сравните исполнителей"],
  "ob.2.sub": [
    "Narx, masofa va javob vaqtini solishtiring",
    "Сравните цену, расстояние и время ответа",
  ],
  "ob.3.title": ["Demo ma’lumotlar", "Демонстрационные данные"],
  "ob.3.sub": [
    "Nuqtalar va xizmatlar tekshirilmagan; arizalar yuborilmaydi",
    "Точки и услуги не проверены; заявки не отправляются",
  ],
  "profile.executor": ["Ijrochi bo'lish", "Стать исполнителем"],
  "trust.title": ["Ishonch darajasi", "Уровень доверия"],
  "trust.guest": ["Mehmon", "Гость"],
  "trust.resident": ["Aholi", "Житель"],
  "trust.checking": ["Tekshiruvda", "На проверке"],
  "trust.verified": ["Tasdiqlangan ijrochi", "Подтверждённый исполнитель"],
  "trust.verifiedShort": ["Ijrochi", "Исполнитель"],
  "trust.guestNote": [
    "Aholi bo'lish uchun telefon raqamingizni tasdiqlang — bu ariza yuborish va yordam olish uchun kerak",
    "Подтвердите номер телефона, чтобы стать жителем — нужно для заявок и помощи",
  ],
  "trust.phone": ["Telefon raqam", "Номер телефона"],
  "trust.getSms": ["SMS kodni olish", "Получить SMS-код"],
  "trust.smsSent": ["Tasdiqlash kodi yuborildi:", "Код подтверждения отправлен:"],
  "trust.demoCode": ["(demo kod:", "(демо-код:"],
  "trust.code": ["SMS kod", "SMS-код"],
  "trust.confirm": ["Tasdiqlash", "Подтвердить"],
  "trust.residentNote": [
    "Ijrochi bo'lish uchun hujjatlarni yuklang — tekshiruv 1 ish kunida",
    "Загрузите документы, чтобы стать исполнителем — проверка за 1 рабочий день",
  ],
  "trust.docPassport": ["Pasport / ID karta", "Паспорт / ID-карта"],
  "trust.docSelfi": ["Selfi (hujjat bilan)", "Селфи (с документом)"],
  "trust.docDiploma": ["Mehnat guvohnomasi", "Диплом / сертификат"],
  "trust.sendDocs": ["Tekshiruvga yuborish", "Отправить на проверку"],
  "trust.checkingNote": [
    "Hujjatlaringiz ko'rib chiqilmoqda — natijada xabar beramiz",
    "Ваши документы рассматриваются — сообщим о результате",
  ],
  "trust.verifiedNote": [
    "Siz tasdiqlangan ijrochisiz — endi arizalarni qabul qilishingiz mumkin",
    "Вы подтверждённый исполнитель — теперь можете принимать заявки",
  ],
  "pro.title": ["Ijrochi bo'lish / PRO tarif", "Стать исполнителем / PRO"],
  "pro.price": ["29 000 so'm / oy — istalgan vaqt bekor qilinadi", "29 000 сум / мес — отмена в любое время"],
  "pro.f1": ["PRO belgisi — mijozlar sizni tanlaydi", "Значок PRO — клиенты выбирают вас"],
  "pro.f2": ["Arizalarda birinchi ko'rinish", "Первый показ в заявках"],
  "pro.f3": ["Oyiga 3 ta bepul reklama e'loni", "3 бесплатных объявления в месяц"],
  "pro.cta": ["PRO ni sinash (demo)", "Попробовать PRO (демо)"],
  "pro.active": ["PRO faol", "PRO активен"],
  "eco.title": ["Eko bonuslar", "Эко-бонусы"],
  "eco.bonus": ["Eko bonuslar", "Эко-бонусы"],
  "eco.how": [
    "Chiqindi ajratish va yashil amallar uchun ball to'plang",
    "Копите баллы за сортировку отходов и зелёные поступки",
  ],
  "eco.points": ["500 ball", "500 баллов"],
  "eco.next": [
    "Keyingi daraja uchun 300 ball qoldi",
    "До следующего уровня осталось 300 баллов",
  ],
  "exec.verified": ["Tasdiqlangan", "Подтверждён"],
  "exec.jobs": ["ta ish", "работ"],
  "exec.respond": ["javob", "ответ"],
  "exec.free": ["Bepul", "Бесплатно"],
  "exec.from": ["so'mdan", "сум от"],
  "exec.call": ["Qo'ng'iroq", "Звонок"],
  "exec.write": ["Yozish", "Написать"],
  "svc.executors": ["Eng yaqin ijrochilar", "Ближайшие исполнители"],
  "home.needSub": ["3 bosqichda · 2 daqiqa", "3 шага · 2 минуты"],
  "home.giveSub": ["Mos so'rovlarni ko'rish", "Смотреть подходящие просьбы"],
  "home.searchEntry": [
    "Xizmat, dorixona yoki nuqta qidirish",
    "Найти услугу, аптеку или место",
  ],
  "home.helpGive": ["Yordam bera olaman", "Могу помочь"],
  "home.findPath": ["Mobil yo'l topish", "Найти доступный путь"],
  "home.firstStep": ["Birinchi qadam", "Первый шаг"],
  "home.s1": [
    "Nimadir yordam berilishini bilmayman",
    "Не знаю, какая помощь мне положена",
  ],
  "home.s2": ["Qayerga borishimni bilaman", "Знаю, куда идти"],
  "home.s3": ["Mustaqil bora olmayman", "Не могу добраться самостоятельно"],
  "home.categories": ["Yordam yo'nalishlari", "Направления помощи"],
  "home.announcements": ["Mahalla e'lonlari", "Объявления махалли"],
  "home.testRequest": ["Test ariza berish", "Подать тестовую заявку"],
  "home.openChat": ["Maslahat so'rash", "Спросить в чате"],
  "home.all": ["Barchasini ko'rish", "Посмотреть все"],
  "home.notifications": ["Bildirishnomalar", "Уведомления"],
  "home.notificationsEmpty": [
    "Yangi bildirishnoma yo'q",
    "Новых уведомлений нет",
  ],

  "svc.forWhom": ["Kimga", "Для кого"],
  "svc.conditions": ["Shartlar", "Условия"],
  "svc.where": ["Qayerda olinadi", "Где получить"],
  "svc.docs": ["Hujjatlar", "Документы"],
  "svc.cost": ["Narxi", "Стоимость"],
  "svc.hours": ["Ish vaqti", "Время работы"],
  "svc.source": ["Manba", "Источник"],
  "svc.checked": ["Tekshirilgan sana", "Дата проверки"],
  "svc.report": ["Xato haqida xabar berish", "Сообщить об ошибке"],
  "svc.savePlan": ["Mening rejimga", "В мой план"],
  "svc.saved": ["Rejimga qo'shildi", "Добавлено в план"],
  "svc.inPlan": ["Rejamda", "В плане"],
  "svc.goOfficial": ["Rasmiy sahifaga o'tish", "Перейти на официальную страницу"],
  "svc.appointment": ["Yozilish", "Запись"],
  "svc.all": ["Barchasi", "Все"],
  "svc.howToGet": ["Qanday foydalanish kerak", "Как получить"],
  "svc.heroTitle": ["Mahallam", "Махалля"],
  "svc.heroHead": ["Barcha xizmatlar bitta joyda", "Все услуги в одном месте"],
  "svc.heroSub": [
    "Nafaqa, yo'l, yordam va mahalla xizmatlarini qulay toping",
    "Пособия, дорога, помощь и услуги махалли — удобно и рядом",
  ],
  "svc.heroCta": ["Xizmatlarni ko'rish", "Смотреть услуги"],

  "cat.family": ["Oila va bolalar", "Семья и дети"],
  "cat.health": ["Salomatlik", "Здоровье"],
  "cat.elderly": ["Qarilar va parvarish", "Пожилые и уход"],
  "cat.disability": ["Nogironlik", "Инвалидность"],
  "cat.housing": ["Uy-joy va xarajatlar", "Жильё и расходы"],
  "cat.employment": ["Bandlik", "Занятость"],
  "cat.mahalla": ["Mahalla hayoti", "Жизнь махалли"],

  "map.layers": ["Qatlam", "Слои"],
  "map.institutions": ["Muassasalar", "Учреждения"],
  "map.barriers": ["To'siqlar", "Препятствия"],
  "map.requests": ["Qo'shni so'rovlari", "Просьбы соседей"],
  "map.alertTitle": ["Yaqin atrofda ogohlantirish", "Тревога рядом"],
  "map.alertSub": [
    "Hududda bir nechta yangi xabar qilingan — yaqinlaringizni ogohlantiring",
    "В районе несколько новых сообщений — предупредите близких",
  ],
  "map.openNow": ["Hozir ochiq", "Открыто сейчас"],
  "map.noData": ["Ma'lumot yo'q", "Нет данных"],
  "map.confirmed": ["Tasdiqlangan", "Подтверждено"],
  "map.resident": ["Fuqaro xabar qildi", "Сообщил житель"],
  "map.report": ["To'siq qo'shish", "Добавить препятствие"],
  "map.reportDone": [
    "Rahmat! Moderator ko'rib chiqadi",
    "Спасибо! Модератор рассмотрит",
  ],
  "map.search": ["Nomi yoki tuman bo'yicha qidiring", "Поиск по названию или району"],
  "map.loading": ["Xarita yuklanmoqda…", "Загрузка карты…"],
  "map.tileError": ["Xarita yuklanmadi", "Карта не загрузилась"],
  "map.tileErrorSub": [
    "Internet aloqasini tekshirib, qayta urinib ko'ring",
    "Проверьте интернет-соединение и попробуйте снова",
  ],
  "map.open24": ["Kun bo'yi ochiq", "Круглосуточно"],
  "map.closed": ["Yopiq", "Закрыто"],
  "map.entrance": ["Kirish", "Вход"],
  "map.hours": ["Ish vaqti", "Время работы"],
  "map.source": ["Manba va sana", "Источник и дата"],
  "map.emptyList": ["Bu qatlamda yozuv yo'q", "В этом слое записей нет"],
  "map.notify": ["Xabar berish", "Сообщить"],
  "map.detour": [
    "Qisqa yo'l 18 daq., lekin zinali. Bepul yo'l 22 daq.",
    "Короткий путь 18 мин, но со ступенями. Безбарьерный путь 22 мин.",
  ],

  "help.title": ["Yo'l-yo'lakay yordam", "Помощь по пути"],
  "help.subtitle": [
    "Koordinator orqali qo'shni yordami",
    "Соседская помощь через координатора",
  ],
  "help.modeNeed": ["Yordam so'rayman", "Прошу помощь"],
  "help.modeGive": ["Yordam bera olaman", "Могу помочь"],
  "help.step1": ["Yaratish", "Создание"],
  "help.step2": ["Tekshirish", "Проверка"],
  "help.step3": ["Yo'l bo'yicha", "По пути"],
  "help.step4": ["Kelishuv", "Согласование"],
  "help.step5": ["Yakunlash", "Завершение"],
  "help.stKind": ["Muammo", "Проблема"],
  "help.stPlace": ["Joy", "Место"],
  "help.stRoute": ["Yo'l", "Маршрут"],
  "help.type": ["Yordam turi", "Вид помощи"],
  "help.zone": ["Tuman (taxminiy)", "Район (примерный)"],
  "help.time": ["Qulay vaqt", "Удобное время"],
  "help.details": [
    "Batafsil koordinatorga ko'rinadi",
    "Подробности видит координатор",
  ],
  "help.rules": ["Koordinator tekshiradi", "Проверка координатора"],
  "help.rule1": ["Xavfli vazifalar rad etiladi", "Опасные задания исключаются"],
  "help.rule2": ["Pul yig'ish taqiqlanadi", "Сбор денег запрещён"],
  "help.rule3": [
    "Shaxsiy hujjatlar so'ralmaydi",
    "Личные документы не запрашиваются",
  ],
  "help.transport": ["Transport", "Транспорт"],
  "help.deviation": ["Boshlanish va tugash", "Начало и конец пути"],
  "help.found": ["Mos so'rovlar", "Подходящие просьбы"],
  "help.detourTitle": ["Yo'lga qo'shimcha vaqt", "Дополнительное время к пути"],
  "help.baseRoute": ["Oddiy yo'l", "Обычный путь"],
  "help.withPoint": ["Nuqtalar orqali", "Через точки"],
  "help.extra": ["Yo'lga +4 daqiqa", "+4 минуты к пути"],
  "help.waitNote": [
    "Kutish vaqti alohida hisoblanadi. Yo'l ma'lumot bo'lmasa — ko'rsatilmaydi.",
    "Время ожидания учитывается отдельно. Если маршрут неизвестен — оценка не показывается.",
  ],
  "help.bothConfirm": ["Ikkala tomon tasdiqlaydi", "Обе стороны подтверждают"],
  "help.confirm": ["Tasdiqlayman", "Подтверждаю"],
  "help.transfer": ["Koordinator orqali uzatiladi", "Передаётся через координатора"],
  "help.minDetails": [
    "Faqat zarur ma'lumot uzatiladi",
    "Передаётся минимум нужных деталей",
  ],
  "help.receiveConfirm": ["Yordam qabul qilindi", "Помощь получена"],
  "help.problem": ["Muammo bor", "Есть проблема"],
  "help.cancelReturn": ["Bekor qilinsa — koordinatorga qaytariladi", "При отмене возвращается координатору"],
  "help.emergency": [
    "Ehtimol holatlar uchun 112 yoki tegishli xizmatlarga murojaat qiling",
    "В экстренных случаях звоните 112 или в профильные службы",
  ],
  "help.privacy": [
    "Manzil va sog'liq ma'lumotlari ommaviy ko'rinmaydi",
    "Адрес и данные о здоровье не публикуются",
  ],
  "help.volunteerIntro": [
    "Yo'lingizga mos so'rovlarni tanlang",
    "Выберите просьбы, подходящие вашему пути",
  ],
  "help.noMatch": ["Mos so'rov yo'q", "Подходящих просьб нет"],

  "chat.title": ["Chat", "Чат"],
  "chat.auto": ["Avtomatik yordamchi", "Автопомощник"],
  "chat.employee": ["Mahalla xodimi", "Сотрудник махалли"],
  "chat.coordinator": ["Volonter koordinatori", "Координатор волонтёров"],
  "chat.placeholder": ["Xabar yozing...", "Напишите сообщение..."],
  "chat.send": ["Yuborish", "Отправить"],
  "chat.hint": [
    "Bot mavzuni tanlashda yordam beradi. Haqiqiy xodim bilan aloqa — demo rejimida.",
    "Бот помогает выбрать тему. Связь с реальным сотрудником — в демо-режиме.",
  ],
  "chat.q1": ["Qanday yordam kerak?", "Какая помощь нужна?"],
  "chat.aiPreview": [
    "Salom! Qanday yordam kerak?",
    "Здравствуйте! Какая помощь нужна?",
  ],
  "chat.opened": ["Ochilgan", "Открыт"],
  "chat.empty": ["Hozircha xabar yo'q", "Пока нет сообщений"],
  "chat.sub": [
    "Uchta suhbat — har biri alohida tarix bilan",
    "Три чата — у каждого своя история",
  ],
  "chat.ai": ["Mahalla AI", "Mahalla AI"],
  "chat.coordinatorReply": [
    "Murojaatingiz koordinatorga uzatildi. (demo rejim)",
    "Обращение передано координатору. (демо-режим)",
  ],
  "chat.employeeReply": [
    "Savolingiz mahalla xodimiga uzatildi. (demo rejim)",
    "Ваш вопрос передан сотруднику махалли. (демо-режим)",
  ],
  "chat.session": ["Session", "Сессия"],

  "family.title": ["Mening oilam", "Моя семья"],
  "family.head": [
    "Barcha oila a'zolari bitta joyda",
    "Все члены семьи в одном месте",
  ],
  "family.sub": [
    "Ya'qinlaringiz haqidagi ma'lumotlarni birga saqlang",
    "Храните данные о близких вместе",
  ],
  "family.cta": ["A'zolarni ko'rish", "Смотреть участников"],
  "family.members": ["a'zo", "участников"],
  "family.yosh": ["yosh", "лет"],
  "family.saved": ["ma'lumotlar saqlangan", "данные сохранены"],
  "chat.q2": ["Yo'l haqida ma'lumot kerakmi?", "Нужна информация о дороге?"],
  "chat.pickTopic": ["Mavzu tanlang", "Выберите тему"],

  "profile.plan": ["Mening rejam", "Мой план"],
  "profile.addresses": ["Saqlangan manzillar", "Сохранённые адреса"],
  "profile.settings": ["Sozlamalar", "Настройки"],
  "profile.bigText": ["Katta shrift", "Крупный шрифт"],
  "profile.voice": ["Ovozli kiritish", "Голосовой ввод"],
  "profile.language": ["Til", "Язык"],
  "profile.cabinet": ["Mahalla kabineti", "Кабинет махалли"],
  "profile.cabinetNote": [
    "Xodimlar uchun — demo",
    "Для сотрудников — демо",
  ],
  "profile.requests": ["Mening arizalarim", "Мои заявки"],
  "profile.emptyPlan": ["Reja hali bo'sh", "План пока пуст"],
  "profile.emptyRequests": ["Ariza yo'q", "Заявок нет"],
  "profile.telegramUser": ["Telegram orqali kirdingiz", "Вы вошли через Telegram"],
  "profile.guest": ["Mehmon", "Гость"],
  "profile.addAddress": ["Manzil qo'shish", "Добавить адрес"],
  "profile.demoSaved": ["Demo: saqlandi", "Демо: сохранено"],
  "profile.account": ["Hisob", "Аккаунт"],
  "profile.support": ["Yordam", "Поддержка"],
  "profile.help": ["Yordam markazi", "Центр помощи"],

  "req.title": ["Test ariza", "Тестовая заявка"],
  "req.topic": ["Mavzu", "Тема"],
  "req.note": ["Izoh", "Комментарий"],
  "req.notePh": ["Vaziyatni qisqacha yozing...", "Кратко опишите ситуацию..."],
  "req.submit": ["Test arizani saqlash", "Сохранить тестовую заявку"],
  "req.done": ["Test ariza qurilmada saqlandi", "Тестовая заявка сохранена на устройстве"],
  "req.number": ["Ariza raqami", "Номер заявки"],
  "req.disclaimer": [
    "Bu test ariza. Rasmiy yuborish tegishli tizim orqali amalga oshiriladi.",
    "Это тестовая заявка. Официальная подача происходит через систему ведомства.",
  ],
  "req.again": ["Yana ariza", "Ещё заявка"],

  "cab.title": ["Mahalla kabineti", "Кабинет махалли"],
  "cab.demo": [
    "Demo hisobot — raqamlar shartli",
    "Демо-отчёт — цифры условные",
  ],
  "cab.coverage": ["20 daqiqalik piyoda yayilish", "Доступность 20 минут пешком"],
  "cab.legend": ["Hududlari bo'yicha xarita", "Шкала по территориям"],
  "cab.needIndex": ["Ko'rsatkichlar komponentlari", "Компоненты показателя"],
  "cab.unresolved": ["Hal bo'lmagan muammolar", "Нерешённые проблемы"],
  "cab.roles": ["Kim nima ko'radi", "Кто и что видит"],

  "err.title": ["Sahifa topilmadi", "Страница не найдена"],
  "err.home": ["Bosh sahifaga", "На главную"],
} as const;

export type DictKey = keyof typeof dict;

type I18nCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: DictKey) => string;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mm.lang") as Lang | null;
      if (saved === "uz" || saved === "ru") setLangState(saved);
    } catch {}
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("mm.lang", l);
    } catch {}
    document.documentElement.lang = l;
  }, []);

  const t = useCallback(
    (k: DictKey) => {
      const pair = dict[k];
      return lang === "uz" ? pair[0] : pair[1];
    },
    [lang],
  );

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

/** Ma'lumot yozuvlari uchun ikki tilli matn */
export type Bi = { uz: string; ru: string };
export function bi(b: Bi, lang: Lang): string {
  return lang === "uz" ? b.uz : b.ru;
}
