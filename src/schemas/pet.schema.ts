import { z } from 'zod';
import { identifierSchema } from './common.schema';

const namedItemSchema = z.strictObject({ id: identifierSchema, name: z.string().min(1) });
export const petSchema = z.strictObject({
  id: identifierSchema,
  category: namedItemSchema,
  name: z.string().min(1),
  photoUrls: z.array(z.url()),
  tags: z.array(namedItemSchema),
  status: z.enum(['available', 'pending', 'sold']),
});
export type PetPayload = z.infer<typeof petSchema>;
