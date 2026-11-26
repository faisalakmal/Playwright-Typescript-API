import { test, expect } from '../../src/fixtures/api.fixture';
import { petSchema } from '../../src/schemas/pet.schema';
import { orderSchema } from '../../src/schemas/store.schema';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { expectJson, expectMessage, expectPersisted } from '../support/assertions';

test('store: place order for own pet, read, delete, verify 404', async ({
  pets,
  store,
  petData,
  orderData,
}) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  const order = expectJson(await store.createOrder(orderData), 200, orderSchema);
  expect(order).toMatchObject({ ...orderData, shipDate: expect.any(String) });
  expect(Date.parse(order.shipDate)).toBe(Date.parse(orderData.shipDate));
  const persisted = await expectPersisted(
    () => store.getOrder(orderData.id),
    orderSchema,
    (body) => body.petId === petData.id,
  );
  expect(persisted).toEqual(order);
  expectMessage(await store.deleteOrder(orderData.id), String(orderData.id));
  const missing = expectJson(await store.getOrder(orderData.id), 404, apiMessageSchema);
  expect(missing.message).toBe('Order not found');
});
