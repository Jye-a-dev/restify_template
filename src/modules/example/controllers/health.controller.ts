import type { Request, Response } from 'restify';
import { sendSuccess } from '../../../common/response.js';
import { env } from '../../../config/env.js';

const APP_VERSION = process.env.npm_package_version ?? '1.0.0';

export function getHealth(_req: Request, res: Response): Promise<void> {
  sendSuccess(
    res,
    {
      status: 'ok' as const,
      uptime: Number(process.uptime().toFixed(3)),
      environment: env.NODE_ENV,
      version: APP_VERSION,
    },
    'Service is healthy',
    200,
  );
  return Promise.resolve();
}
