/**
 * Idempotency helper — stores processed keys in memory for lightweight use.
 * For production, replace with Redis-backed store.
 */

const processedKeys = new Map();
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const checkIdempotency = (key) => {
  const entry = processedKeys.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TTL_MS) {
    processedKeys.delete(key);
    return null;
  }
  return entry.response;
};

export const storeIdempotency = (key, response) => {
  processedKeys.set(key, { response, timestamp: Date.now() });
};

export const idempotencyMiddleware = (req, res, next) => {
  const key = req.headers['idempotency-key'];
  if (!key) return next();

  const cached = checkIdempotency(key);
  if (cached) {
    return res.status(200).json({ ...cached, idempotent: true });
  }

  // Intercept json to cache it
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      storeIdempotency(key, body);
    }
    return originalJson(body);
  };

  next();
};
