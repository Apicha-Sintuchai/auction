import client from './client';
import type { Product } from '../types';

export const productApi = {
  getAll: () => client.get<Product[]>('/products'),
  getById: (id: string) => client.get<Product>(`/products/${id}`),
  getMyProducts: () => client.get<Product[]>('/products/my'),
  create: (data: {
    productName: string;
    description?: string;
    condition?: string;
    weightKg: number;
    categoryId: string;
  }) => client.post<Product>('/products', data),
  update: (id: string, data: Partial<{
    productName: string;
    description: string;
    condition: string;
    weightKg: number;
    categoryId: string;
  }>) => client.patch<Product>(`/products/${id}`, data),
  delete: (id: string) => client.delete(`/products/${id}`),
  submitForReview: (id: string, data: { trackingNumber: string; submissionNote?: string }) =>
    client.post<Product>(`/products/${id}/submit`, data),
  // Admin
  getAllSubmissions: () => client.get<Product[]>('/products/admin/submissions'),
  reviewSubmission: (id: string, data: { approve: boolean; adminNote?: string }) =>
    client.patch<Product>(`/products/admin/${id}/review`, data),
};
