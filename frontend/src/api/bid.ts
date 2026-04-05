import client from './client';
import type { Bid } from '../types';

export const bidApi = {
  getByAuction: (auctionId: string) =>
    client.get<Bid[]>(`/bids/auctions/${auctionId}`),
  getMyBids: () => client.get<Bid[]>('/bids/me'),
  place: (auctionId: string, data: { amount: number; isAutoBid?: boolean; maxAmount?: number }) =>
    client.post<Bid>(`/bids/auctions/${auctionId}`, data),
};
