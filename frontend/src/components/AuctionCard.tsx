import { Link } from 'react-router-dom';
import type { Auction } from '../types';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-green-950 text-green-400 border border-green-800',
    PENDING: 'bg-yellow-950 text-yellow-400 border border-yellow-800',
    ENDED: 'bg-zinc-800 text-zinc-400 border border-zinc-700',
    CANCELLED: 'bg-red-950 text-red-400 border border-red-800',
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[status] ?? map.ENDED}`}>
      {status}
    </span>
  );
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

function timeLeft(endTime: string) {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return 'Ended';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return `${h}h ${m}m`;
}

export default function AuctionCard({ auction }: { auction: Auction }) {
  // imageUrl คือ field จริงใน CdnProduct model
  const img = auction.product?.images?.[0]?.imageUrl;

  return (
    <Link
      to={`/auctions/${auction.id}`}
      className="group block bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-red-600 transition-colors"
    >
      {/* Image */}
      <div className="w-full h-44 bg-zinc-800 flex items-center justify-center overflow-hidden relative">
        {img ? (
          <img
            src={img}
            alt={auction.product?.productName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-5xl opacity-40">📦</span>
        )}
        {/* Status overlay */}
        <div className="absolute top-2 left-2">
          <StatusBadge status={auction.status} />
        </div>
        {auction.status === 'ACTIVE' && (
          <div className="absolute top-2 right-2 bg-black/70 text-orange-400 text-xs px-2 py-0.5 rounded-full font-mono">
            ⏱ {timeLeft(auction.endTime)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-white text-sm mb-3 truncate">
          {auction.product?.productName ?? 'Product'}
        </h3>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">ราคาปัจจุบัน</span>
            <span className="font-bold text-red-400 text-base">{formatCurrency(auction.currentPrice)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">ราคาเริ่มต้น</span>
            <span className="text-zinc-300">{formatCurrency(auction.startPrice)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">ขั้นต่ำ</span>
            <span className="text-zinc-300">+{formatCurrency(auction.minBidStep)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
