import type { Server } from 'restify';
import {
  createSuccessResponseSchema,
  errorResponseSchema,
  openApiRegistry,
  z,
} from '../../../common/openapi/registry.js';
import { asyncHandler } from '../../../common/utils/asyncHandler.js';
import { env } from '../../../config/env.js';
import {
  createExample,
  deleteExample,
  getExampleById,
  listExamples,
  updateExample,
} from '../controllers/example.controller.js';
import {
  createExampleBodySchema,
  exampleIdParamSchema,
  exampleSchema,
  listExamplesQuerySchema,
  updateExampleBodySchema,
} from '../dto/example.dto.js';

export function registerExampleRoutes(server: Server): void {
  const basePath = `${env.API_PREFIX}/examples`;
  const itemPath = `${basePath}/:id`;
  const openApiItemPath = `${basePath}/{id}`;

  openApiRegistry.registerPath({
    method: 'get',
    path: basePath,
    tags: ['Examples'],
    summary: 'List all examples',
    description: 'Retrieve all example items from the in-memory store with optional filtering.',
    request: {
      query: listExamplesQuerySchema,
    },
    responses: {
      200: {
        description: 'List of examples retrieved successfully',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(z.array(exampleSchema), 'ExampleListResponse'),
          },
        },
      },
    },
  });

  openApiRegistry.registerPath({
    method: 'get',
    path: openApiItemPath,
    tags: ['Examples'],
    summary: 'Get example by ID',
    request: {
      params: exampleIdParamSchema,
    },
    responses: {
      200: {
        description: 'Example retrieved successfully',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(exampleSchema, 'ExampleDetailResponse'),
          },
        },
      },
      404: {
        description: 'Example not found',
        content: {
          'application/json': {
            schema: errorResponseSchema,
          },
        },
      },
    },
  });

  openApiRegistry.registerPath({
    method: 'post',
    path: basePath,
    tags: ['Examples'],
    summary: 'Create a new example',
    request: {
      body: {
        required: true,
        content: {
          'application/json': {
            schema: createExampleBodySchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: 'Example created successfully',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(exampleSchema, 'ExampleCreateResponse'),
          },
        },
      },
      422: {
        description: 'Validation failed',
        content: {
          'application/json': {
            schema: errorResponseSchema,
          },
        },
      },
    },
  });

  openApiRegistry.registerPath({
    method: 'patch',
    path: openApiItemPath,
    tags: ['Examples'],
    summary: 'Update an existing example',
    request: {
      params: exampleIdParamSchema,
      body: {
        required: true,
        content: {
          'application/json': {
            schema: updateExampleBodySchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: 'Example updated successfully',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(exampleSchema, 'ExampleUpdateResponse'),
          },
        },
      },
      404: {
        description: 'Example not found',
        content: {
          'application/json': {
            schema: errorResponseSchema,
          },
        },
      },
      422: {
        description: 'Validation failed',
        content: {
          'application/json': {
            schema: errorResponseSchema,
          },
        },
      },
    },
  });

  openApiRegistry.registerPath({
    method: 'delete',
    path: openApiItemPath,
    tags: ['Examples'],
    summary: 'Delete an example',
    request: {
      params: exampleIdParamSchema,
    },
    responses: {
      200: {
        description: 'Example deleted successfully',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(exampleSchema, 'ExampleDeleteResponse'),
          },
        },
      },
      404: {
        description: 'Example not found',
        content: {
          'application/json': {
            schema: errorResponseSchema,
          },
        },
      },
    },
  });

  server.get(basePath, asyncHandler(listExamples));
  server.get(itemPath, asyncHandler(getExampleById));
  server.post(basePath, asyncHandler(createExample));
  server.patch(itemPath, asyncHandler(updateExample));
  server.del(itemPath, asyncHandler(deleteExample));
}
