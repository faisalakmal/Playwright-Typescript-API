import { test, expect } from '../../src/fixtures/api.fixture';
import { invalidId } from '../../src/test-data/payload.factory';
import { env } from '../../src/utils/env.config';
import type { ApiResult } from '../../src/clients/base.client';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { expectJson } from '../support/assertions';

// Public Petstore v2 differs from its own Swagger contract. Keep documented expectations;
// expected failures become unexpected passes (and fail CI) when upstream fixes them.
function expectBadRequest(result: ApiResult, knownStatus: number) {
  const isPublicDemo = new URL(env.BASE_URL).hostname === 'petstore.swagger.io';
  const status = result.response.status();
  // Validate actual known behavior before marking xfail so transport/other status failures stay real failures.
  expect(isPublicDemo ? [400, knownStatus] : [400]).toContain(status);
  if (status !== 400) expectJson(result, knownStatus, apiMessageSchema);
  test.fail(isPublicDemo, 'Known public Petstore defect: documented 400 is returned as 404/500');
  expect(status).toBe(400);
}
test('contract gap pet: malformed path ID should return 400', async ({ pets }) => {
  expectBadRequest(await pets.get(invalidId), 404);
});
test('contract gap store: malformed path ID should return 400', async ({ store }) => {
  expectBadRequest(await store.getOrder(invalidId), 404);
});
test('contract gap pet: invalid ID type on update should return 400', async ({ pets, petData }) => {
  expectBadRequest(await pets.update({ ...petData, id: invalidId }), 500);
});
test('contract gap store: invalid order ID type should return 400', async ({
  store,
  orderData,
}) => {
  expectBadRequest(await store.createOrder({ ...orderData, id: invalidId }), 500);
});
test('contract gap user: invalid ID type on update should return 400', async ({
  users,
  userData,
}) => {
  expectBadRequest(await users.update(userData.username, { ...userData, id: invalidId }), 500);
});

test('contract gap user: nonexistent login credentials should return 400', async ({
  users,
  userData,
}) => {
  expectBadRequest(await users.login(userData.username, 'definitely-wrong-password'), 200);
});
