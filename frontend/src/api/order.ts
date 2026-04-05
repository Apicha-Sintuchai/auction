import client from './client';

export const orderApi = {
  getAll: () => client.get<any[]>('/orders'),
  getById: (id: string) => client.get<any>(`/orders/${id}`),
  setAddress: (id: string, data: { addressId: string; carrierId: string }) =>
    client.patch<any>(`/orders/${id}/address`, data),
  openClaim: (id: string, data: { description: string; evidenceUrl?: string }) =>
    client.post<any>(`/orders/${id}/claims`, data),
  getClaims: (id: string) => client.get<any[]>(`/orders/${id}/claims`),
  // admin
  updateStatus: (id: string, status: string) =>
    client.patch<any>(`/orders/admin/${id}/status`, { status }),
  setTracking: (id: string, data: { trackingNumber: string; trackingUrl?: string }) =>
    client.patch<any>(`/orders/admin/${id}/tracking`, data),
  getAllAdmin: () => client.get<any[]>('/orders/admin'),
  updateClaimStatus: (claimId: string, status: string) =>
    client.patch<any>(`/orders/admin/claims/${claimId}/status`, { status }),
};
