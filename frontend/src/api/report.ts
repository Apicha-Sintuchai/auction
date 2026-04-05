import client from './client';

export const reportApi = {
  revenue: () => client.get<any[]>('/admin/reports/revenue'),
  categories: () => client.get<any[]>('/admin/reports/categories'),
  shippingIssues: () => client.get<any[]>('/admin/reports/shipping-issues'),
  deposits: () => client.get<any[]>('/admin/reports/deposits'),
};
