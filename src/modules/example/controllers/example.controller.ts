import type { Request, Response } from 'restify';
import { sendSuccess } from '../../../common/response.js';
import {
  createExampleBodySchema,
  exampleIdParamSchema,
  listExamplesQuerySchema,
  updateExampleBodySchema,
} from '../dto/example.dto.js';
import { exampleService } from '../services/example.service.js';

export function listExamples(req: Request, res: Response): Promise<void> {
  const query = listExamplesQuerySchema.parse(req.query ?? {});
  const items = exampleService.findAll(query);
  sendSuccess(res, items, 'Examples retrieved successfully');
  return Promise.resolve();
}

export function getExampleById(req: Request, res: Response): Promise<void> {
  const { id } = exampleIdParamSchema.parse(req.params ?? {});
  const item = exampleService.findById(id);
  sendSuccess(res, item, 'Example retrieved successfully');
  return Promise.resolve();
}

export function createExample(req: Request, res: Response): Promise<void> {
  const body = createExampleBodySchema.parse(req.body ?? {});
  const created = exampleService.create(body);
  sendSuccess(res, created, 'Example created successfully', 201);
  return Promise.resolve();
}

export function updateExample(req: Request, res: Response): Promise<void> {
  const { id } = exampleIdParamSchema.parse(req.params ?? {});
  const body = updateExampleBodySchema.parse(req.body ?? {});
  const updated = exampleService.update(id, body);
  sendSuccess(res, updated, 'Example updated successfully');
  return Promise.resolve();
}

export function deleteExample(req: Request, res: Response): Promise<void> {
  const { id } = exampleIdParamSchema.parse(req.params ?? {});
  const deleted = exampleService.delete(id);
  sendSuccess(res, deleted, 'Example deleted successfully');
  return Promise.resolve();
}
