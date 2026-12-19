/**
 * Middleware: авторизация + rate limiting.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

// ─── Rate Limiter (in-memory, fixed window) ─────────────────

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Чистим старые записи каждые 5 минут
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore) {
    if (entry.resetAt < now) rateLimitStore.delete(key);
  }
}, 5 * 60 * 1000);

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfter: number;
}

/**
 * Rate limiter: N запросов в окно (мс) на ключ (IP/user).
 */
export function rateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000,
): RateLimitResult {
  const now = Date.now();
  let entry = rateLimitStore.get(key);

  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + windowMs };
    rateLimitStore.set(key, entry);
  }

  entry.count++;

  const allowed = entry.count <= maxRequests;
  const remaining = Math.max(0, maxRequests - entry.count);
  const retryAfter = Math.ceil((entry.resetAt - now) / 1000);

  return { allowed, remaining, resetAt: entry.resetAt, retryAfter };
}

/**
 * Определяет ключ клиента (IP).
 */
export function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  if (Array.isArray(forwarded)) return forwarded[0];
  return req.socket?.remoteAddress || "unknown";
}

/**
 * Middleware: проверяет rate limit.
 * Возвращает true если запрос разрешён, false если отправлен 429.
 */
export function applyRateLimit(
  req: VercelRequest,
  res: VercelResponse,
  maxRequests = 20,
  windowMs = 60_000,
): boolean {
  const ip = getClientIp(req);
  const result = rateLimit(ip, maxRequests, windowMs);

  res.setHeader("X-RateLimit-Limit", String(maxRequests));
  res.setHeader("X-RateLimit-Remaining", String(result.remaining));
  res.setHeader("X-RateLimit-Reset", String(result.resetAt));

  if (!result.allowed) {
    res.setHeader("Retry-After", String(result.retryAfter));
    res.status(429).json({
      error: "Слишком много запросов. Подождите и попробуйте снова.",
      retryAfter: result.retryAfter,
    });
    return false;
  }

  return true;
}

// ─── Авторизация ────────────────────────────────────────────

/**
 * Middleware: проверяет Bearer token для защищённых endpoints.
 * Возвращает true если авторизован, false если отправлен 401.
 */
export function requireAuth(
  req: VercelRequest,
  res: VercelResponse,
): boolean {
  const expectedToken = process.env.API_AUTH_TOKEN;

  // Если токен не настроен — пропускаем (dev mode)
  if (!expectedToken) return true;

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      error: "Требуется авторизация. Добавьте заголовок: Authorization: Bearer <token>",
    });
    return false;
  }

  const token = authHeader.slice(7);
  if (token !== expectedToken) {
    res.status(403).json({ error: "Неверный токен." });
    return false;
  }

  return true;
}

// ─── Контекст диалога ───────────────────────────────────────

interface ConversationEntry {
  messages: Array<{
    role: "user" | "assistant";
    text: string;
    timestamp: number;
    topicId?: string;
  }>;
  lastActive: number;
}

const conversations = new Map<string, ConversationEntry>();
const SESSION_TTL = 30 * 60 * 1000; // 30 минут

// Чистим старые сессии
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of conversations) {
    if (now - entry.lastActive > SESSION_TTL) conversations.delete(key);
  }
}, 5 * 60 * 1000);

/**
 * Получает или создаёт сессию.
 */
export function getSession(sessionId: string): ConversationEntry {
  let session = conversations.get(sessionId);

  if (!session || Date.now() - session.lastActive > SESSION_TTL) {
    session = { messages: [], lastActive: Date.now() };
    conversations.set(sessionId, session);
  }

  session.lastActive = Date.now();
  return session;
}

/**
 * Добавляет сообщение в сессию.
 */
export function addMessage(
  sessionId: string,
  role: "user" | "assistant",
  text: string,
  topicId?: string,
): void {
  const session = getSession(sessionId);
  session.messages.push({ role, text, timestamp: Date.now(), topicId });
  // Храним максимум 20 сообщений
  if (session.messages.length > 20) {
    session.messages = session.messages.slice(-20);
  }
}

/**
 * Возвращает историю сессии (последние N сообщений).
 */
export function getHistory(
  sessionId: string,
  limit = 5,
): Array<{ role: string; text: string }> {
  const session = conversations.get(sessionId);
  if (!session) return [];
  return session.messages.slice(-limit).map((m) => ({
    role: m.role,
    text: m.text,
  }));
}

/**
 * Генерирует session ID из запроса (или создаёт новый).
 */
export function getOrCreateSessionId(req: VercelRequest): string {
  const fromBody = req.body?.sessionId;
  if (fromBody && typeof fromBody === "string") return fromBody;

  const fromHeader = req.headers["x-session-id"];
  if (typeof fromHeader === "string") return fromHeader;

  // Fallback: IP-based session
  return `session-${getClientIp(req)}`;
}
