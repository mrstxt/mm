/**
 * YAQIN LLM — интеграция с AI API для свободного диалога.
 */

const AI_API_URL = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
const AI_API_KEY = process.env.AI_API_KEY || "";
const AI_MODEL = process.env.AI_MODEL || "gpt-4o-mini";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface LLMResponse {
  answer: string;
  model: string;
  tokens?: number;
}

/**
 * Формирует системный промпт для AI-ассистента махалли.
 */
export function buildSystemPrompt(language: string): string {
  const langName = language === "uz-latn"
    ? "o'zbekcha (lotin yozuvi)"
    : language === "uz-cyrl"
    ? "ўзбекча (кирилл)"
    : "русский";

  return `Ты — YAQIN, дружелюбный AI-ассистент для жителей махалли (общины) в Узбекистане.

Твоя роль:
- Помогать с социальными, юридическими, медицинскими, образовательными вопросами
- Отвечать на общие вопросы как обычный чат-бот
- Быть полезным, дружелюбным и понятным

Правила:
- Отвечай на языке пользователя: ${langName}
- Будь кратким (3-5 предложений), если не просят подробнее
- Используй конкретную информацию: адреса, телефоны, суммы
- Если не знаешь — честно скажи и предложи обратиться в махаллинский комитет
- НЕ выдумывай факты, законы или суммы
- Не запрашивай персональные данные (паспорт, телефон, ИНН)

Контекст Узбекистана:
- Валюта: узбекский сум (UZS)
- Столица: Ташкент
- Языки: узбекский, русский
- Госпортал: my.gov.uz
- Горячая линия: 1000`;
}

/**
 * Отправляет запрос к LLM API.
 */
export async function chatWithLLM(
  message: string,
  language: string,
  history: ChatMessage[] = [],
): Promise<LLMResponse> {
  if (!AI_API_KEY) {
    return {
      answer: language === "ru"
        ? "AI-режим пока недоступен (API ключ не настроен). Попробуйте задать вопрос по социальным услугам."
        : language === "uz-latn"
        ? "AI rejimi hozircha mavjud emas (API kalit sozlanmagan). Ijtimoiy xizmatlar bo'yicha savol bering."
        : "AI режими ҳозирча мавжуд эмас. Ижтимоий хизматлар бўйича савол беринг.",
      model: "offline",
    };
  }

  try {
    const messages = [
      { role: "system" as const, content: buildSystemPrompt(language) },
      // Последние сообщения из истории для контекста
      ...history.slice(-6).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.text,
      })),
      { role: "user" as const, content: message },
    ];

    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`LLM API error (${response.status}):`, error);
      return {
        answer: language === "ru"
          ? "Извините, AI временно недоступен. Попробуйте позже или задайте вопрос по социальным услугам."
          : "AI vaqtinchalik mavjud emas. Keyinroq urinib ko'ring.",
        model: AI_MODEL,
      };
    }

    const data = (await response.json()) as any;
    const answer = data.choices?.[0]?.message?.content || "";
    const tokens = data.usage?.total_tokens;

    return {
      answer: answer || "Извините, не удалось сформировать ответ.",
      model: data.model || AI_MODEL,
      tokens,
    };
  } catch (error: any) {
    console.error("LLM error:", error.message);
    return {
      answer: language === "ru"
        ? "Ошибка соединения с AI. Попробуйте позже."
        : "AI bilan aloqa xatosi. Keyinroq urinib ko'ring.",
      model: "error",
    };
  }
}
