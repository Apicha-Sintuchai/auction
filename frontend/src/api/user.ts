import client from './client';
import type { User, Address } from '../types';

export const userApi = {
  getMe: () => client.get<User>('/users/me'),
  updateMe: (data: Partial<{ username: string; email: string; phonenumber: string }>) =>
    client.patch<User>('/users/me', data),
  submitKyc: (data: { idCardUrl: string; selfieUrl: string }) =>
    client.post('/users/me/kyc', data),
  getAddresses: () => client.get<Address[]>('/users/me/addresses'),
  addAddress: (data: Omit<Address, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) =>
    client.post<Address>('/users/me/addresses', data),
  updateAddress: (id: string, data: Partial<Address>) =>
    client.patch<Address>(`/users/me/addresses/${id}`, data),
  deleteAddress: (id: string) => client.delete(`/users/me/addresses/${id}`),
  // Admin
  getAllUsers: () => client.get<User[]>('/users/admin'),
  approveKyc: (id: string, approve: boolean) =>
    client.patch(`/users/admin/${id}/kyc`, { approve }),
  updateRole: (id: string, role: 'BUYER' | 'SELLER' | 'ADMIN') =>
    client.patch(`/users/admin/${id}/role`, { role }),
};
