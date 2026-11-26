import { BaseClient } from './base.client';

export class StoreClient extends BaseClient {
  inventory() {
    return this.send('GET', 'store/inventory');
  }
  createOrder(payload: unknown) {
    return this.send('POST', 'store/order', payload);
  }
  getOrder(id: string | number) {
    return this.send('GET', `store/order/${encodeURIComponent(id)}`);
  }
  deleteOrder(id: string | number) {
    return this.send('DELETE', `store/order/${encodeURIComponent(id)}`);
  }
}
