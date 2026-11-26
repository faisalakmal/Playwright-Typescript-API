import { z } from 'zod';
import { identifierSchema } from './common.schema';

export const orderSchema = z.strictObject({
  id: identifierSchema,
  petId: identifierSchema,
  quantity: z.number().int().positive(),
  // Petstore serializes Java timestamps with offsets such as +0000.
  shipDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Expected timestamp'),
  status: z.enum(['placed', 'approved', 'delivered']),
  complete: z.boolean(),
});
export type OrderPayload = z.infer<typeof orderSchema>;
