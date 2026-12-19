import { Request, Response, NextFunction } from 'express';
import { decodeId } from '../utils/idCrypto';
import { walkAndTransformIds } from '../utils/idWalker';

// Decrypts id fields in params/body/query before they reach controllers.
// Apply globally, before routes: app.use(decodeIdsMiddleware)

function decodeAndCoerce(value: unknown): string | number {
  const decoded = decodeId(String(value));
  return /^-?\d+$/.test(decoded) ? Number(decoded) : decoded;
}

export function decodeIdsMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.params && Object.keys(req.params).length > 0) {
      req.params = walkAndTransformIds(req.params, decodeAndCoerce) as typeof req.params;
    }

    if (req.body && typeof req.body === 'object') {
      req.body = walkAndTransformIds(req.body, decodeAndCoerce);
    }

    if (req.query && Object.keys(req.query).length > 0) {
      req.query = walkAndTransformIds(req.query, decodeAndCoerce) as typeof req.query;
    }

    next();
  } catch (error) {
    return res.status(400).json({ message: 'Invalid or malformed identifier.' });
  }
}
