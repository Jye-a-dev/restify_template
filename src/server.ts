import { createApp } from './app.js';
import { logger } from './common/logger.js';
import { env } from './config/env.js';

const server = createApp();
let isShuttingDown = false;

server.listen(env.PORT, '0.0.0.0', () => {
  logger.info(
    {
      port: env.PORT,
      environment: env.NODE_ENV,
      appUrl: env.APP_URL,
      apiPrefix: env.API_PREFIX,
      swaggerPath: env.SWAGGER_PATH,
    },
    `Restify server listening on 0.0.0.0:${String(env.PORT)}`,
  );
});

function gracefulShutdown(signal: string): void {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  logger.info({ signal }, 'Received shutdown signal, closing HTTP server...');

  const forceExitTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out, forcing exit');
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(() => {
    clearTimeout(forceExitTimer);
    logger.info('HTTP server closed gracefully');
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  gracefulShutdown('SIGTERM');
});

process.on('unhandledRejection', (reason: unknown) => {
  logger.error({ reason }, 'Unhandled Promise Rejection');
});

process.on('uncaughtException', (err: Error) => {
  logger.fatal({ err }, 'Uncaught Exception');
  process.exit(1);
});
