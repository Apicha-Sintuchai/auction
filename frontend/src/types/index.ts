export interface User {
  id: string;
  username: string;
  email: string;
  phonenumber: string;
  role: string;
  kycStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  productName: string;
  description: string | null;
  condition: string | null;
  weightKg: number;
  categoryId: string;
  sellerId: string | null;
  submissionStatus: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  submissionNote: string | null;
  trackingNumber: string | null;
  adminNote: string | null;
  category: Category;
  images: ProductImage[];
  seller?: { id: string; username: string; email?: string };
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  productId: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Auction {
  id: string;
  startPrice: number;
  currentPrice: number;
  minBidStep: number;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
  productId: string;
  sellerId: string;
  product?: Product;
  seller?: User;
}

export interface Bid {
  id: string;
  amount: number;
  isAutoBid: boolean;
  maxAmount: number | null;
  auctionId: string;
  bidderId: string;
  createdAt: string;
  bidder?: { username: string };
}

export interface Wallet {
  id: string;
  balance: number;
  userId: string;
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  status: string;
  note: string | null;
  slipUrl: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  auction?: Auction;
}

export interface Notification {
  id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Address {
  id: string;
  houseNumber: string;
  village: string | null;
  alley: string | null;
  road: string | null;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}
