import { BaseClient } from './base.client';

export class UserClient extends BaseClient {
  create(payload: unknown) {
    return this.send('POST', 'user', payload);
  }
  get(username: string) {
    return this.send('GET', `user/${encodeURIComponent(username)}`);
  }
  update(username: string, payload: unknown) {
    return this.send('PUT', `user/${encodeURIComponent(username)}`, payload);
  }
  delete(username: string) {
    return this.send('DELETE', `user/${encodeURIComponent(username)}`);
  }
  login(username: string, password: string) {
    return this.send('GET', 'user/login', undefined, { username, password });
  }
  logout() {
    return this.send('GET', 'user/logout');
  }
}
