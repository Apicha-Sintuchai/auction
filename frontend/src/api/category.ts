import client from './client';
import type { Category } from '../types';

export const categoryApi = {
  getAll: () => client.get<Category[]>('/admin/categories'),
  create: (data: { name: string }) => client.post<Category>('/admin/categories', data),
  update: (id: string, data: { name: string }) =>
    client.patch<Category>(`/admin/categories/${id}`, data),
  delete: (id: string) => client.delete(`/admin/categories/${id}`),
};
