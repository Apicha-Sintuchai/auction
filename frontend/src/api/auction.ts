import client from './client';
import type { Auction } from '../types';

export const auctionApi = {
  getAll: () => client.get<Auction[]>('/auctions'),
  getById: (id: string) => client.get<Auction>(`/auctions/${id}`),
  create: (data: {
    productId: string;
    startPrice: number;
    minBidStep: number;
    startTime: string;
    endTime: string;
  }) => client.post<Auction>('/auctions', data),
  updateStatus: (id: string, status: string) =>
    client.patch<Auction>(`/auctions/admin/${id}/status`, { status }),
};
