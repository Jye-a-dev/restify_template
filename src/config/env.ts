import 'dotenv/config';
import { z } from 'zod';

const emptyToUndefined = (value: unknown): unknown => {
  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }
  return value;
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(3000)),
  APP_URL: z.preprocess(emptyToUndefined, z.url().default('http://localhost:3000')),
  API_PREFIX: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .min(1)
      .refine((val) => val.startsWith('/'), {
        error: 'API_PREFIX must start with "/"',
      })
      .default('/api'),
  ),
  SWAGGER_PATH: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .min(1)
      .refine((val) => val.startsWith('/'), {
        error: 'SWAGGER_PATH must start with "/"',
      })
      .default('/docs'),
  ),
  CORS_ORIGIN: z.preprocess(emptyToUndefined, z.string().min(1).default('*')),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    const path = issue.path.join('.') || 'ENV';
    console.error(`  - ${path}: ${issue.message}`);
  }
  process.exit(1);
}

export const env: Readonly<Env> = Object.freeze(parsed.data);
