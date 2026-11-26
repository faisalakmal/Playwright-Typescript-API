import { faker } from '@faker-js/faker';
import { env } from '../utils/env.config';
import type { PetPayload } from '../schemas/pet.schema';
import type { OrderPayload } from '../schemas/store.schema';
import type { UserPayload } from '../schemas/user.schema';

export function uniqueId(): number {
  return faker.number.int({ min: 1_000_000_000_000, max: 8_000_000_000_000 });
}
export function buildPet(): PetPayload {
  return {
    id: uniqueId(),
    name: `qa-pet-${faker.string.uuid()}`,
    category: { id: 1, name: 'qa-category' },
    photoUrls: ['https://example.com/pet.jpg'],
    tags: [{ id: 1, name: 'qa-automation' }],
    status: 'available',
  };
}
export function buildOrder(petId: number): OrderPayload {
  return {
    id: uniqueId(),
    petId,
    quantity: 1,
    shipDate: new Date().toISOString(),
    status: 'placed',
    complete: false,
  };
}
export function buildUser(): UserPayload {
  return {
    id: uniqueId(),
    username: `${env.AUTH_USERNAME}_${faker.string.uuid()}`,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: env.AUTH_PASSWORD,
    phone: faker.phone.number(),
    userStatus: 1,
  };
}
export const invalidId = 'not-a-number';
