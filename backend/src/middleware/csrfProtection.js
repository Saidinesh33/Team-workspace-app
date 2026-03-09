/**
 * Lightweight CSRF protection using custom header check (Double Submit Pattern).
 * For cookie-based sessions, use the `csurf` package instead.
 * This approach is suitable for JWT + Authorization header setups.
 */

export const csrfProtection = (req, res, next) => {
  // GET/HEAD/OPTIONS are safe methods — skip
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({ message: 'CSRF check failed: invalid origin.' });
  }

  if (!origin && referer && !referer.startsWith(allowedOrigin)) {
    return res.status(403).json({ message: 'CSRF check failed: invalid referer.' });
  }

  next();
};
