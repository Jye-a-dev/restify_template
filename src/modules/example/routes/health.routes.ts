import type { Server } from 'restify';
import { createSuccessResponseSchema, openApiRegistry } from '../../../common/openapi/registry.js';
import { asyncHandler } from '../../../common/utils/asyncHandler.js';
import { env } from '../../../config/env.js';
import { getHealth } from '../controllers/health.controller.js';
import { healthDataSchema } from '../dto/example.dto.js';

export function registerHealthRoutes(server: Server): void {
  const healthPath = `${env.API_PREFIX}/health`;

  openApiRegistry.registerPath({
    method: 'get',
    path: healthPath,
    tags: ['Health'],
    summary: 'Health check',
    description: 'Returns service health status, uptime, environment, and version.',
    security: [],
    responses: {
      200: {
        description: 'Service is healthy',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(healthDataSchema, 'HealthResponse'),
          },
        },
      },
    },
  });

  server.get(healthPath, asyncHandler(getHealth));
}
