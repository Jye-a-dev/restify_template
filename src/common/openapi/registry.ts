import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z, type ZodType } from 'zod';
import { env } from '../../config/env.js';

extendZodWithOpenApi(z);

export const openApiRegistry = new OpenAPIRegistry();

openApiRegistry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'Enter JWT Bearer token in the format: Bearer <token>',
});

export const errorResponseSchema = z
  .object({
    success: z.literal(false).openapi({ example: false }),
    data: z.unknown().nullable().openapi({ example: null }),
    message: z.string().openapi({ example: 'Validation failed' }),
    timestamp: z.iso.datetime().openapi({ example: '2026-01-01T00:00:00.000Z' }),
  })
  .openapi('ErrorResponse');

export function createSuccessResponseSchema<T extends ZodType>(dataSchema: T, refName?: string) {
  const schema = z.object({
    success: z.literal(true).openapi({ example: true }),
    data: dataSchema,
    message: z.string().openapi({ example: 'Success' }),
    timestamp: z.iso.datetime().openapi({ example: '2026-01-01T00:00:00.000Z' }),
  });

  return refName ? schema.openapi(refName) : schema;
}

export function generateOpenApiDocument() {
  const generator = new OpenApiGeneratorV31(openApiRegistry.definitions);
  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'Restify Template API',
      version: '1.0.0',
      description:
        'Production-ready Restify REST API template built with Node.js ESM, TypeScript Strict, Zod validation, Pino logging, and OpenAPI 3.1.',
    },
    servers: [
      {
        url: env.APP_URL,
        description: `${env.NODE_ENV} server`,
      },
    ],
    security: [{ bearerAuth: [] }],
  });
}

export { z };
