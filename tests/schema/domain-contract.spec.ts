import { test, expect } from '../../src/fixtures/api.fixture';
import { petSchema } from '../../src/schemas/pet.schema';
import { orderSchema } from '../../src/schemas/store.schema';
import { userSchema } from '../../src/schemas/user.schema';
import { expectJson, expectMessage, expectPersisted } from '../support/assertions';

for (const status of ['available', 'pending', 'sold'] as const) {
  test(`schema: pet status ${status} preserves nested category/tags`, async ({ pets, petData }) => {
    const payload = { ...petData, status };
    expect(expectJson(await pets.create(payload), 200, petSchema)).toEqual(payload);
  });
}
test('schema: order preserves integer quantity, boolean completion and ship date', async ({
  pets,
  store,
  petData,
  orderData,
}) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  const payload = { ...orderData, quantity: 2, complete: true, status: 'approved' as const };
  const order = expectJson(await store.createOrder(payload), 200, orderSchema);
  expect(order).toMatchObject({ ...payload, shipDate: expect.any(String) });
  expect(Date.parse(order.shipDate)).toBe(Date.parse(payload.shipDate));
});
test('schema: user response preserves typed contact details and status', async ({
  users,
  userData,
}) => {
  expectMessage(await users.create(userData), String(userData.id));
  const body = await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (user) => user.id === userData.id,
  );
  expect(body.email).toBe(userData.email);
  expect(body.phone).toBe(userData.phone);
  expect(body.userStatus).toBe(userData.userStatus);
});
