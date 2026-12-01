import type { Request, Response, Server } from 'restify';
import { ZodError } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../errors.js';
import { getRequestLogger } from '../logger.js';
import { sendError } from '../response.js';

interface HttpLikeError extends Error {
  statusCode?: number;
  body?: {
    code?: string;
    message?: string;
  };
}

function formatZodIssues(err: ZodError): { path: string; message: string; code: string }[] {
  return err.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
    code: issue.code,
  }));
}

function handleErrorResponse(req: Request, res: Response, err: unknown): void {
  if (res.headersSent) {
    return;
  }

  const log = getRequestLogger(req.requestId);

  if (err instanceof ZodError) {
    const issues = formatZodIssues(err);
    log.warn({ err, issues, path: req.path() }, 'Request validation failed');
    sendError(res, 422, 'Validation failed', { issues });
    return;
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      log.error({ err, code: err.code, path: req.path() }, err.message);
    } else {
      log.warn({ code: err.code, statusCode: err.statusCode, path: req.path() }, err.message);
    }
    sendError(res, err.statusCode, err.message, err.details ?? null);
    return;
  }

  const httpErr = err as HttpLikeError | undefined;
  const statusCode =
    httpErr && typeof httpErr.statusCode === 'number' && httpErr.statusCode >= 400
      ? httpErr.statusCode
      : 500;

  if (statusCode < 500) {
    const message = httpErr?.body?.message ?? httpErr?.message ?? 'Request error';
    log.warn({ statusCode, path: req.path(), err: httpErr }, message);
    sendError(res, statusCode, message, null);
    return;
  }

  log.error({ err, path: req.path(), method: req.method }, 'Unhandled server error');
  const rawMessage = httpErr?.message;
  const message =
    env.NODE_ENV === 'production'
      ? 'Internal server error'
      : rawMessage && rawMessage.length > 0
        ? rawMessage
        : 'Internal server error';
  sendError(res, 500, message, null);
}

export function registerErrorHandlers(server: Server): void {
  server.on('NotFound', (req: Request, res: Response, _err: Error, callback: () => void): void => {
    if (!res.headersSent) {
      const log = getRequestLogger(req.requestId);
      log.warn({ method: req.method, path: req.path() }, 'Route not found');
      sendError(res, 404, `Route ${req.method ?? 'UNKNOWN'} ${req.path()} not found`, null);
    }
    callback();
  });

  server.on(
    'restifyError',
    (req: Request, res: Response, err: unknown, callback: () => void): void => {
      handleErrorResponse(req, res, err);
      callback();
    },
  );
}
