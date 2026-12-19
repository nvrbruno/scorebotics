import { Request, Response, NextFunction } from 'express';
import { encodeId } from '../utils/idCrypto';
import { walkAndTransformIds } from '../utils/idWalker';

// Encrypts id fields in JSON responses, recursively, including nested arrays/objects.
// Apply globally, before routes: app.use(encodeIdsMiddleware)

export function encodeIdsMiddleware(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json.bind(res);

  res.json = (body: unknown) => {
    try {
      const encodedBody = walkAndTransformIds(body, (value) => encodeId(value as string | number));
      return originalJson(encodedBody);
    } catch (error) {
      console.error('Failed to encrypt response ids:', error);
      return originalJson(body);
    }
  };

  next();
}
