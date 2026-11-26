import { resolve } from 'node:path';
import { config } from 'dotenv';
import { z } from 'zod';

const projectRoot = resolve(__dirname, '../..');
const environmentValues = { ...process.env };

// One local file contains all profiles. Shell/CI variables remain authoritative.
config({
  path: resolve(projectRoot, '.env'),
  override: false,
  quiet: true,
  // Do not mutate process.env; each Playwright worker resolves the same file.
  processEnv: environmentValues,
});

const environmentSchema = z.enum(['dev', 'staging', 'production']);
const selectedEnvironment = environmentSchema.safeParse(environmentValues.TEST_ENV ?? 'dev');
if (!selectedEnvironment.success) {
  throw new Error('Invalid TEST_ENV: expected dev, staging, or production');
}
const testEnvironment = selectedEnvironment.data;
const configurationKeys = [
  'BASE_URL',
  'API_KEY',
  'AUTH_USERNAME',
  'AUTH_PASSWORD',
  'SLA_MS',
  'REQUEST_TIMEOUT_MS',
  'WORKERS',
  'CONSISTENCY_TIMEOUT_MS',
] as const;
const selectedValues = Object.fromEntries(
  configurationKeys.map((key) => {
    const profileKey = `${testEnvironment.toUpperCase()}_${key}`;
    return [
      key,
      process.env[key] ??
        process.env[profileKey] ??
        environmentValues[profileKey] ??
        environmentValues[key],
    ];
  }),
);

const configurationSchema = z.object({
  TEST_ENV: environmentSchema,
  BASE_URL: z
    .url()
    .default('https://petstore.swagger.io/v2/')
    .transform((value) => `${value.replace(/\/+$/, '')}/`),
  API_KEY: z.string().trim().default(''),
  AUTH_USERNAME: z
    .string()
    .regex(/^[a-zA-Z0-9_-]+$/)
    .default('qa_petstore'),
  AUTH_PASSWORD: z.string().min(1).default('petstore-demo-password'),
  SLA_MS: z.coerce.number().int().positive().default(2000),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  WORKERS: z.coerce.number().int().positive().default(1),
  CONSISTENCY_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
});

// Do not print input values: validation errors must never expose secrets.
const parsed = configurationSchema.safeParse({ ...selectedValues, TEST_ENV: testEnvironment });
if (!parsed.success) {
  throw new Error(
    `Invalid environment configuration: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`,
  );
}
export const env = parsed.data;

export function apiHeaders(apiKey = env.API_KEY): Record<string, string> {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': 'playwright-typescript-api/1.0',
    ...(apiKey ? { api_key: apiKey } : {}),
  };
}
