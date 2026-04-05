import client from './client';
import type { User } from '../types';

export const authApi = {
  register: (data: { username: string; email: string; password: string; phonenumber: string }) =>
    client.post<{ message: string; user: User }>('/auth/register', data),

  login: (data: { username: string; password: string }) =>
    client.post<{ message: string }>('/auth/login', data),

  me: () => client.get<User>('/users/me'),
};
