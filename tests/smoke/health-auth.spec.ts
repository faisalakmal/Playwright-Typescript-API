import { test, expect } from '../../src/fixtures/api.fixture';
import { inventorySchema } from '../../src/schemas/common.schema';
import { petSchema } from '../../src/schemas/pet.schema';
import { userSchema } from '../../src/schemas/user.schema';
import { expectJson, expectMessage, expectPersisted } from '../support/assertions';

test('smoke: store inventory returns integer quantities', async ({ store }) => {
  const body = expectJson(await store.inventory(), 200, inventorySchema);
  expect(Object.keys(body).length).toBeGreaterThan(0);
  expect(Object.values(body).every((quantity) => quantity >= 0)).toBe(true);
});
test('smoke: pet can be created and retrieved', async ({ pets, petData }) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  const persisted = await expectPersisted(
    () => pets.get(petData.id),
    petSchema,
    (pet) => pet.name === petData.name,
  );
  expect(persisted).toEqual(petData);
});
test('smoke: user can be created and retrieved', async ({ users, userData }) => {
  expectMessage(await users.create(userData), String(userData.id));
  const user = await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (body) => body.id === userData.id,
  );
  const publicData = userSchema.omit({ password: true }).strip().parse(userData);
  expect(user).toMatchObject(publicData);
});
test('smoke: login and logout return demo session acknowledgements', async ({
  users,
  userData,
}) => {
  expectMessage(await users.create(userData), String(userData.id));
  const loginResult = await users.login(userData.username, userData.password);
  const body = expectMessage(loginResult);
  expect(body.message).toMatch(/^logged in user session:/);
  expect(loginResult.response.headers()['x-expires-after']).toBeTruthy();
  expect(loginResult.response.headers()['x-rate-limit']).toMatch(/^\d+$/);
  expectMessage(await users.logout(), 'ok');
});
