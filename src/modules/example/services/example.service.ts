import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../../../common/errors.js';
import type {
  CreateExampleDto,
  ListExamplesQueryDto,
  UpdateExampleDto,
} from '../dto/example.dto.js';
import type { ExampleEntity } from '../entities/example.entity.js';

export class ExampleService {
  private readonly store = new Map<string, ExampleEntity>();

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData(): void {
    const now = new Date().toISOString();
    const seededId = '550e8400-e29b-41d4-a716-446655440000';
    this.store.set(seededId, {
      id: seededId,
      title: 'Welcome to Restify Template',
      description: 'Default seeded example item stored in memory.',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  public findAll(query: ListExamplesQueryDto): ExampleEntity[] {
    let items = Array.from(this.store.values());

    if (query.isActive !== undefined) {
      const targetActive = query.isActive === 'true';
      items = items.filter((item) => item.isActive === targetActive);
    }

    if (query.search) {
      const term = query.search.toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          (item.description?.toLowerCase().includes(term) ?? false),
      );
    }

    return items;
  }

  public findById(id: string): ExampleEntity {
    const item = this.store.get(id);
    if (!item) {
      throw new NotFoundError(`Example with id "${id}" not found`);
    }
    return item;
  }

  public create(dto: CreateExampleDto): ExampleEntity {
    const now = new Date().toISOString();
    const entity: ExampleEntity = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description ?? null,
      isActive: dto.isActive,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(entity.id, entity);
    return entity;
  }

  public update(id: string, dto: UpdateExampleDto): ExampleEntity {
    const existing = this.findById(id);
    const updated: ExampleEntity = {
      ...existing,
      title: dto.title ?? existing.title,
      description: dto.description !== undefined ? dto.description : existing.description,
      isActive: dto.isActive ?? existing.isActive,
      updatedAt: new Date().toISOString(),
    };
    this.store.set(id, updated);
    return updated;
  }

  public delete(id: string): ExampleEntity {
    const existing = this.findById(id);
    this.store.delete(id);
    return existing;
  }
}

export const exampleService = new ExampleService();
