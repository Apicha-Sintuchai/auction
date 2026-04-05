import client from './client';

export const ticketApi = {
  getAll: () => client.get<any[]>('/tickets'),
  create: (data: { subject: string; message: string; orderId?: string }) =>
    client.post<any>('/tickets', data),
  // admin
  getAllAdmin: () => client.get<any[]>('/tickets/admin'),
  updateStatus: (id: string, status: string) =>
    client.patch<any>(`/tickets/admin/${id}/status`, { status }),
};
