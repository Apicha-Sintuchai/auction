import client from './client';
import type { Notification } from '../types';

export const notificationApi = {
  getAll: () => client.get<Notification[]>('/notifications'),
  markRead: (id: string) => client.patch(`/notifications/${id}/read`),
  markAllRead: () => client.patch('/notifications/read-all'),
};
