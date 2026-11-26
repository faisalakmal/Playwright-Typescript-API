import { test, expect } from '../../src/fixtures/api.fixture';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { buildUser, uniqueId } from '../../src/test-data/payload.factory';
import { expectJson } from '../support/assertions';

test('negative pet: nonexistent numeric ID returns 404', async ({ pets }) => {
  const body = expectJson(await pets.get(uniqueId()), 404, apiMessageSchema);
  expect(body.message).toBe('Pet not found');
});
test('negative store: nonexistent order returns 404', async ({ store }) => {
  const body = expectJson(await store.getOrder(uniqueId()), 404, apiMessageSchema);
  expect(body.message).toBe('Order not found');
});
test('negative store: deleting nonexistent order returns 404', async ({ store }) => {
  const body = expectJson(await store.deleteOrder(uniqueId()), 404, apiMessageSchema);
  expect(body.message).toBe('Order Not Found');
});
test('negative user: nonexistent username returns 404', async ({ users }) => {
  const body = expectJson(await users.get(buildUser().username), 404, apiMessageSchema);
  expect(body.message).toBe('User not found');
});
