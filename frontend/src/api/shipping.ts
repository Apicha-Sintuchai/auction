import client from './client';

export const shippingApi = {
  getCarriers: () => client.get<any[]>('/shipping/carriers'),
  getRates: (carrierId: string) => client.get<any[]>(`/shipping/carriers/${carrierId}/rates`),
  // admin
  addCarrier: (data: { name: string; description?: string }) =>
    client.post<any>('/shipping/admin/carriers', data),
  addRate: (data: { carrierId: string; minWeightKg: number; maxWeightKg: number; price: number }) =>
    client.post<any>('/shipping/admin/rates', data),
};
