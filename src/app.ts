import restify, { type Next, type Request, type Response, type Server } from 'restify';
import { getRequestLogger } from './common/logger.js';
import { corsMiddleware } from './common/middlewares/cors.js';
import { registerErrorHandlers } from './common/middlewares/errorHandler.js';
import { requestIdMiddleware } from './common/middlewares/requestId.js';
import { securityHeadersMiddleware } from './common/middlewares/security.js';
import { registerSwaggerRoutes } from './common/openapi/swagger.js';
import { registerExampleRoutes } from './modules/example/routes/example.routes.js';
import { registerHealthRoutes } from './modules/example/routes/health.routes.js';

const requestStartTimes = new WeakMap<Request, bigint>();

export function createApp(): Server {
  const server = restify.createServer({
    name: 'restify_template',
    ignoreTrailingSlash: true,
    handleUncaughtExceptions: false,
  });

  // Pre-routing middleware
  server.pre(restify.pre.sanitizePath());
  server.pre(requestIdMiddleware);
  server.pre(securityHeadersMiddleware);
  server.pre(corsMiddleware);
  server.pre((req: Request, _res: Response, next: Next): void => {
    requestStartTimes.set(req, process.hrtime.bigint());
    next();
  });

  // Standard Restify plugins
  server.use(restify.plugins.requestLogger());
  server.use(restify.plugins.queryParser({ mapParams: false }));
  server.use(
    restify.plugins.bodyParser({
      mapParams: false,
      maxBodySize: 1024 * 1024, // 1 MB
    }),
  );
  server.use(
    restify.plugins.throttle({
      burst: 100,
      rate: 50,
      ip: true,
    }),
  );

  // Register feature module routes
  registerHealthRoutes(server);
  registerExampleRoutes(server);

  // Register OpenAPI 3.1 JSON spec & Swagger UI
  registerSwaggerRoutes(server);

  // Register global error & 404 handlers
  registerErrorHandlers(server);

  // Structured Pino request completion logging
  server.on('after', (req: Request, res: Response): void => {
    const startedAt = requestStartTimes.get(req);
    const durationMs = startedAt
      ? Number((process.hrtime.bigint() - startedAt) / 1_000_000n)
      : undefined;

    const log = getRequestLogger(req.requestId);
    log.info(
      {
        method: req.method,
        path: req.path(),
        statusCode: res.statusCode,
        durationMs,
        remoteAddress: req.socket.remoteAddress,
      },
      'HTTP request completed',
    );
  });

  return server;
}
