import { test, expect } from '../../src/fixtures/api.fixture';
import { petSchema } from '../../src/schemas/pet.schema';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { expectJson, expectMessage, expectPersisted } from '../support/assertions';

test('pet: create, read, update, verify persistence, delete, verify 404', async ({
  pets,
  petData,
}) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  expect(
    await expectPersisted(
      () => pets.get(petData.id),
      petSchema,
      (pet) => pet.name === petData.name,
    ),
  ).toEqual(petData);
  const update = { ...petData, name: `${petData.name}-updated`, status: 'sold' as const };
  expect(expectJson(await pets.update(update), 200, petSchema)).toEqual(update);
  expect(
    await expectPersisted(
      () => pets.get(petData.id),
      petSchema,
      (pet) => pet.status === 'sold',
    ),
  ).toEqual(update);
  expectMessage(await pets.delete(petData.id), String(petData.id));
  const missing = expectJson(await pets.get(petData.id), 404, apiMessageSchema);
  expect(missing.message).toBe('Pet not found');
});
