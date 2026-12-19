/**
 * GET /api/docs — OpenAPI 3.0 документация YAQIN Agent API
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

const OPENAPI_SPEC = {
  openapi: "3.0.3",
  info: {
    title: "YAQIN Agent API",
    description: "AI-ассистент махалли — автономный бот с базой знаний (50+ статей, 5 направлений, 3 языка).",
    version: "2.0.0",
    contact: { name: "Mahalla Team" },
  },
  servers: [
    { url: "https://yaqin-agent.vercel.app", description: "Production" },
  ],
  paths: {
    "/api/ask": {
      post: {
        summary: "Задать вопрос по базе знаний",
        description: "Использует только базу знаний (50+ статей). Для свободного диалога используйте /api/chat.",
        tags: ["Chat"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  question: { type: "string", maxLength: 400, example: "Как получить детское пособие?" },
                  topicId: { type: "string", example: "child-benefits", description: "Quick reply по теме" },
                  language: { type: "string", enum: ["ru", "uz-latn", "uz-cyrl"], example: "ru" },
                  sessionId: { type: "string", example: "user-abc123", description: "ID сессии для контекста" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Ответ агента" },
          400: { description: "Некорректный запрос" },
          429: { description: "Превышен rate limit (20/мин)" },
        },
      },
    },
    "/api/chat": {
      post: {
        summary: "Свободный диалог с AI",
        description: "AI-чат: сначала ищет в базе знаний, если не нашёл — отвечает через LLM. Поддерживает контекст диалога.",
        tags: ["Chat"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["message"],
                properties: {
                  message: { type: "string", maxLength: 2000, example: "Расскажи историю про Навруз" },
                  sessionId: { type: "string", example: "user-abc123" },
                  language: { type: "string", enum: ["ru", "uz-latn", "uz-cyrl"], default: "ru" },
                  mode: { type: "string", enum: ["auto", "ai", "knowledge"], default: "auto", description: "auto=база+LLM, ai=только LLM, knowledge=только база" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Ответ AI",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    ok: { type: "boolean" },
                    answer: { type: "string" },
                    source: { type: "string", enum: ["knowledge", "llm"] },
                    sessionId: { type: "string" },
                    history: { type: "array" },
                  },
                },
              },
            },
          },
          400: { description: "Некорректный запрос" },
          429: { description: "Rate limit (15/мин)" },
        },
      },
    },
    "/api/feedback": {
      post: {
        summary: "Отправить обратную связь",
        description: "👍 или 👎 на ответ бота.",
        tags: ["Feedback"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rating"],
                properties: {
                  sessionId: { type: "string" },
                  messageId: { type: "integer" },
                  rating: { type: "string", enum: ["up", "down"] },
                  comment: { type: "string", maxLength: 500 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Отзыв сохранён" },
          400: { description: "Некорректный рейтинг" },
          429: { description: "Rate limit" },
        },
      },
    },
    "/api/learn": {
      post: {
        summary: "Обучение агента через AI",
        description: "Генерирует новую статью базы знаний через AI API. Требует авторизации.",
        tags: ["Admin"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["topic", "direction"],
                properties: {
                  topic: { type: "string", example: "Как оформить инвалидность" },
                  direction: { type: "string", enum: ["legal", "social", "medical", "education", "community"] },
                  details: { type: "string" },
                  language: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Статья создана" },
          401: { description: "Требуется авторизация" },
          403: { description: "Неверный токен" },
          429: { description: "Rate limit (5/мин)" },
          500: { description: "Ошибка AI API" },
        },
      },
    },
    "/api/analytics": {
      get: {
        summary: "Аналитика использования",
        description: "Статистика запросов, обратная связь, популярные вопросы.",
        tags: ["Analytics"],
        parameters: [
          { name: "period", in: "query", schema: { type: "string", enum: ["hour", "day", "week", "month"], default: "day" } },
        ],
        responses: {
          200: { description: "Аналитика" },
          429: { description: "Rate limit" },
        },
      },
    },
    "/api/history": {
      get: {
        summary: "История диалога",
        description: "Возвращает историю сообщений сессии.",
        tags: ["Chat"],
        parameters: [
          { name: "sessionId", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 50 } },
        ],
        responses: {
          200: { description: "История сообщений" },
          429: { description: "Rate limit" },
        },
      },
    },
    "/api/health": {
      get: {
        summary: "Health check",
        tags: ["System"],
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/stats": {
      get: {
        summary: "Быстрая статистика",
        tags: ["System"],
        responses: { 200: { description: "Статистика" } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer" },
    },
  },
  tags: [
    { name: "Chat", description: "Диалог с ботом" },
    { name: "Feedback", description: "Обратная связь" },
    { name: "Admin", description: "Администрирование (требует auth)" },
    { name: "Analytics", description: "Аналитика" },
    { name: "System", description: "Системные endpoints" },
  ],
};

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();

  // If browser asks for HTML, return Swagger UI
  const accept = req.headers.accept || "";
  if (accept.includes("text/html")) {
    res.setHeader("Content-Type", "text/html");
    return res.send(`<!DOCTYPE html>
<html>
<head>
  <title>YAQIN Agent API</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      url: '/api/docs',
      dom_id: '#swagger-ui',
      deepLinking: true,
      presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
      layout: "StandaloneLayout"
    });
  </script>
</body>
</html>`);
  }

  return res.json(OPENAPI_SPEC);
}
