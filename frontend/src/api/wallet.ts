import client from './client';
import type { Wallet, Transaction } from '../types';

export const walletApi = {
  get: () => client.get<Wallet>('/wallet'),
  getTransactions: () => client.get<Transaction[]>('/wallet/transactions'),
  deposit: (data: { amount: number; slipUrl?: string }) =>
    client.post<Transaction>('/wallet/deposit', data),
  withdraw: (data: { amount: number; note?: string }) =>
    client.post<Transaction>('/wallet/withdraw', data),
  getPendingTransactions: () => client.get<any[]>('/wallet/admin/transactions'),
  approveTransaction: (id: string, approve: boolean) =>
    client.patch<Transaction>(`/wallet/admin/transactions/${id}`, { approve }),
};
