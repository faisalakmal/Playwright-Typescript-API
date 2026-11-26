import { z } from 'zod';

export const apiMessageSchema = z.strictObject({
  code: z.number().int(),
  type: z.string(),
  message: z.string(),
});
export const inventorySchema = z.record(z.string(), z.number().int().nonnegative());
export const identifierSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
