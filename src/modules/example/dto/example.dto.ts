import { z } from '../../../common/openapi/registry.js';

export const healthDataSchema = z
  .object({
    status: z.literal('ok').openapi({ example: 'ok' }),
    uptime: z.number().openapi({ example: 12.345 }),
    environment: z.string().openapi({ example: 'development' }),
    version: z.string().openapi({ example: '1.0.0' }),
  })
  .openapi('HealthData');

export const exampleSchema = z
  .object({
    id: z.uuid().openapi({ example: '550e8400-e29b-41d4-a716-446655440000' }),
    title: z.string().min(1).max(120).openapi({ example: 'Sample Example Item' }),
    description: z
      .string()
      .max(500)
      .nullable()
      .openapi({ example: 'This is a sample resource stored in memory.' }),
    isActive: z.boolean().openapi({ example: true }),
    createdAt: z.iso.datetime().openapi({ example: '2026-01-01T00:00:00.000Z' }),
    updatedAt: z.iso.datetime().openapi({ example: '2026-01-01T00:00:00.000Z' }),
  })
  .openapi('Example');

export const exampleIdParamSchema = z.object({
  id: z.uuid().openapi({
    param: { name: 'id', in: 'path', required: true },
    example: '550e8400-e29b-41d4-a716-446655440000',
  }),
});

export const listExamplesQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .optional()
    .openapi({
      param: { name: 'search', in: 'query', required: false },
      example: 'sample',
    }),
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .openapi({
      param: { name: 'isActive', in: 'query', required: false },
      example: 'true',
    }),
});

export const createExampleBodySchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120).openapi({
      example: 'New Example Item',
    }),
    description: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .openapi({ example: 'Optional description' }),
    isActive: z.boolean().optional().default(true).openapi({ example: true }),
  })
  .openapi('CreateExampleDto');

export const updateExampleBodySchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(120).optional().openapi({
      example: 'Updated Example Title',
    }),
    description: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .openapi({ example: 'Updated description' }),
    isActive: z.boolean().optional().openapi({ example: false }),
  })
  .refine(
    (payload) =>
      payload.title !== undefined ||
      payload.description !== undefined ||
      payload.isActive !== undefined,
    {
      error: 'At least one field (title, description, isActive) must be provided',
    },
  )
  .openapi('UpdateExampleDto');

export type CreateExampleDto = z.infer<typeof createExampleBodySchema>;
export type UpdateExampleDto = z.infer<typeof updateExampleBodySchema>;
export type ListExamplesQueryDto = z.infer<typeof listExamplesQuerySchema>;
