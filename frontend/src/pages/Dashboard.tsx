import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { auctionApi } from '../api/auction';
import { bidApi } from '../api/bid';
import { useAuth } from '../context/AuthContext';
import type { Auction, Bid } from '../types';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-green-900 text-green-400',
    PENDING: 'bg-yellow-900 text-yellow-400',
    ENDED: 'bg-gray-800 text-gray-400',
    CANCELLED: 'bg-red-900 text-red-400',
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? map.ENDED}`}>{status}</span>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [myBids, setMyBids] = useState<Bid[]>([]);
  const [tab, setTab] = useState<'auctions' | 'bids'>('auctions');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      auctionApi.getAll(),
      bidApi.getMyBids(),
    ]).then(([aRes, bRes]) => {
      const mine = aRes.data.filter((a) => a.sellerId === user?.id);
      setAuctions(mine);
      setMyBids(bRes.data);
    }).finally(() => setLoading(false));
  }, [user]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <div className="flex gap-2">
          <Link to="/products/new" className="btn-secondary text-sm">+ Product</Link>
          <Link to="/auctions/new" className="btn-primary text-sm">+ Auction</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'My Auctions', value: auctions.length, icon: '🔨' },
          { label: 'Active', value: auctions.filter((a) => a.status === 'ACTIVE').length, icon: '🟢' },
          { label: 'My Bids', value: myBids.length, icon: '💰' },
          { label: 'Won', value: myBids.filter((b: any) => b.auction?.status === 'ENDED').length, icon: '🏆' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <div className="text-3xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <div className="text-gray-500 text-sm">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-gray-900 rounded-lg p-1 w-fit border border-gray-800">
        {(['auctions', 'bids'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === t ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {t === 'auctions' ? 'My Auctions' : 'My Bids'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-gray-500 animate-pulse py-10 text-center">Loading...</div>
      ) : tab === 'auctions' ? (
        <div className="space-y-3">
          {auctions.length === 0 ? (
            <div className="card text-center py-10">
              <p className="text-gray-500 mb-3">You haven't created any auctions yet.</p>
              <Link to="/auctions/new" className="btn-primary">Create Auction</Link>
            </div>
          ) : (
            auctions.map((a) => (
              <Link key={a.id} to={`/auctions/${a.id}`} className="card flex items-center justify-between hover:border-indigo-700 transition-colors block">
                <div>
                  <div className="font-semibold text-white text-sm">{a.product?.productName ?? a.productId}</div>
                  <div className="text-gray-500 text-xs mt-0.5">
                    {new Date(a.endTime).toLocaleDateString('th-TH')}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-bold text-indigo-400">{formatCurrency(a.currentPrice)}</span>
                  <StatusBadge status={a.status} />
                </div>
              </Link>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {myBids.length === 0 ? (
            <div className="card text-center py-10">
              <p className="text-gray-500">You haven't placed any bids yet.</p>
              <Link to="/" className="btn-primary mt-3 inline-block">Browse Auctions</Link>
            </div>
          ) : (
            myBids.map((bid) => (
              <Link key={bid.id} to={`/auctions/${bid.auctionId}`} className="card flex items-center justify-between hover:border-indigo-700 transition-colors block">
                <div>
                  <div className="font-semibold text-white text-sm">Auction #{bid.auctionId.slice(0, 8)}</div>
                  <div className="text-gray-500 text-xs mt-0.5">
                    {new Date(bid.createdAt).toLocaleString('th-TH')}
                    {bid.isAutoBid && <span className="ml-2 text-yellow-500">⚡ auto</span>}
                  </div>
                </div>
                <span className="font-bold text-indigo-400">{formatCurrency(bid.amount)}</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
