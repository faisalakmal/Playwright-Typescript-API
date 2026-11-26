import { z } from 'zod';
import { identifierSchema } from './common.schema';

export const userSchema = z.strictObject({
  id: identifierSchema,
  username: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  password: z.string().min(1),
  phone: z.string().min(1),
  userStatus: z.number().int(),
});
export type UserPayload = z.infer<typeof userSchema>;
