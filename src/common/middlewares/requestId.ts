import { randomUUID } from 'node:crypto';
import type { Next, Request, Response } from 'restify';

export function requestIdMiddleware(req: Request, res: Response, next: Next): void {
  const headerValue = req.headers['x-request-id'];
  const incomingId = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  const requestId = incomingId && incomingId.trim().length > 0 ? incomingId.trim() : randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}
