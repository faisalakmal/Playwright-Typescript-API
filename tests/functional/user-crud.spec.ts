import { test, expect } from '../../src/fixtures/api.fixture';
import { userSchema } from '../../src/schemas/user.schema';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { expectJson, expectMessage, expectPersisted } from '../support/assertions';

test('user: create, read, update, verify persistence, delete, verify 404', async ({
  users,
  userData,
}) => {
  expectMessage(await users.create(userData), String(userData.id));
  const publicData = userSchema.omit({ password: true }).strip().parse(userData);
  const created = await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (user) => user.id === userData.id,
  );
  expect(created).toMatchObject(publicData);
  const update = { ...userData, firstName: `${userData.firstName}-updated`, userStatus: 2 };
  expectMessage(await users.update(userData.username, update), String(userData.id));
  const persisted = await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (user) => user.firstName === update.firstName,
  );
  expect(persisted).toMatchObject({ ...publicData, firstName: update.firstName, userStatus: 2 });
  expectMessage(await users.delete(userData.username), userData.username);
  const missing = expectJson(await users.get(userData.username), 404, apiMessageSchema);
  expect(missing.message).toBe('User not found');
});
