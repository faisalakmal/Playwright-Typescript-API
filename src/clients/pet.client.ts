import { BaseClient } from './base.client';

export class PetClient extends BaseClient {
  create(payload: unknown) {
    return this.send('POST', 'pet', payload);
  }
  get(id: string | number) {
    return this.send('GET', `pet/${encodeURIComponent(id)}`);
  }
  update(payload: unknown) {
    return this.send('PUT', 'pet', payload);
  }
  delete(id: string | number) {
    return this.send('DELETE', `pet/${encodeURIComponent(id)}`);
  }
}
