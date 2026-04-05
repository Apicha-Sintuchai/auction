import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auctionApi } from '../api/auction';
import { bidApi } from '../api/bid';
import { useAuth } from '../context/AuthContext';
import type { Auction, Bid } from '../types';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

function timeLeft(endTime: string) {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return '00:00:00';
  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-green-900 text-green-400',
    PENDING: 'bg-yellow-900 text-yellow-400',
    ENDED: 'bg-gray-800 text-gray-400',
    CANCELLED: 'bg-red-900 text-red-400',
  };
  return <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${map[status] ?? map.ENDED}`}>{status}</span>;
}

export default function AuctionDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [isAutoBid, setIsAutoBid] = useState(false);
  const [maxAmount, setMaxAmount] = useState('');
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [placing, setPlacing] = useState(false);
  const [timer, setTimer] = useState('');
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [youWon, setYouWon] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch auction and bids
  const fetchData = async () => {
    if (!id) return;
    try {
      const [aRes, bRes] = await Promise.all([
        auctionApi.getById(id),
        bidApi.getByAuction(id),
      ]);
      setAuction(aRes.data);
      setBids(bRes.data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  // Timer
  useEffect(() => {
    if (!auction?.endTime || auction.status !== 'ACTIVE') return;
    const interval = setInterval(() => setTimer(timeLeft(auction.endTime)), 1000);
    setTimer(timeLeft(auction.endTime));
    return () => clearInterval(interval);
  }, [auction?.endTime, auction?.status]);

  // WebSocket for live bids with auto-reconnect
  useEffect(() => {
    if (!id) return;

    let destroyed = false;

    const connect = async () => {
      // ดึง token ถ้า login อยู่ ถ้าไม่ก็ anonymous
      let token = '';
      try {
        const res = await fetch('/api/auth/ws-token', { credentials: 'include' });
        if (res.ok) token = (await res.json()).token ?? '';
      } catch { /* anonymous */ }

      if (destroyed) return;

      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const backendHost = import.meta.env.VITE_WS_URL ?? `${protocol}://127.0.0.1:5000`;
      const ws = new WebSocket(`${backendHost}/api/ws/auction/${id}?token=${token}`);
      wsRef.current = ws;
      setWsStatus('connecting');

      const pingInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'PING' }));
        }
      }, 20000);

      ws.onopen = () => {
        setWsStatus('connected');
      };

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.event === 'NEW_BID') {
            setBids((prev) => [data.bid, ...prev]);
            setAuction((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                currentPrice: data.currentPrice,
                // อัปเดต endTime กรณี soft close
                ...(data.endTime ? { endTime: data.endTime } : {}),
              };
            });
          } else if (data.event === 'YOU_WON') {
            setYouWon(true);
            setAuction((prev) => prev ? { ...prev, status: 'ENDED' } : prev);
            setTimeout(() => navigate('/orders'), 3000);
          } else if (data.event === 'AUCTION_ENDED') {
            setAuction((prev) => prev ? { ...prev, status: 'ENDED' } : prev);
          } else if (data.event === 'AUCTION_STARTED') {
            setAuction((prev) => prev ? { ...prev, status: 'ACTIVE' } : prev);
          }
        } catch { /* ignore */ }
      };

      ws.onerror = () => {
        setWsStatus('disconnected');
      };

      ws.onclose = () => {
        clearInterval(pingInterval);
        wsRef.current = null;
        if (destroyed) return;
        // auto-reconnect หลัง 3 วินาที
        setWsStatus('disconnected');
        reconnectRef.current = setTimeout(() => {
          if (!destroyed) connect();
        }, 3000);
      };
    };

    connect();

    return () => {
      destroyed = true;
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [id]);

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setBidError('');
    setBidSuccess('');
    if (!id) return;

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) return setBidError('Enter a valid amount');

    setPlacing(true);
    try {
      const payload: any = { amount, isAutoBid };
      if (isAutoBid && maxAmount) payload.maxAmount = parseFloat(maxAmount);
      await bidApi.place(id, payload);
      setBidSuccess('Bid placed successfully!');
      setBidAmount('');
      setMaxAmount('');
      fetchData();
    } catch (e: any) {
      setBidError(e.message);
    } finally {
      setPlacing(false);
    }
  };

  const minBid = auction ? auction.currentPrice + auction.minBidStep : 0;

  if (loading) return <div className="text-center py-20 text-gray-400 animate-pulse">Loading...</div>;
  if (error) return <div className="text-center py-20 text-red-400">{error}</div>;
  if (!auction) return null;

  const img = auction.product?.images?.[0]?.imageUrl;

  const wsStatusUI = {
    connected:    { dot: 'bg-green-500', text: 'Live', cls: 'text-green-400' },
    connecting:   { dot: 'bg-yellow-500 animate-pulse', text: 'Connecting...', cls: 'text-yellow-400' },
    disconnected: { dot: 'bg-red-500 animate-pulse', text: 'Reconnecting...', cls: 'text-red-400' },
  }[wsStatus];

  return (
    <div className="max-w-5xl mx-auto">
      {/* You Won banner */}
      {youWon && (
        <div className="mb-4 bg-green-900 border border-green-600 text-green-300 text-center py-4 px-6 rounded-xl font-bold text-lg animate-pulse">
          🎉 คุณชนะการประมูล! กำลังพาไปที่ Orders...
        </div>
      )}

      {/* WS status */}
      <div className="flex justify-end mb-2">
        <span className={`flex items-center gap-1.5 text-xs ${wsStatusUI.cls}`}>
          <span className={`w-2 h-2 rounded-full ${wsStatusUI.dot}`} />
          {wsStatusUI.text}
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: product info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Image */}
          <div className="w-full h-72 rounded-xl overflow-hidden bg-gray-800 flex items-center justify-center">
            {img ? (
              <img src={img} alt={auction.product?.productName} className="w-full h-full object-contain" />
            ) : (
              <span className="text-6xl">📦</span>
            )}
          </div>

          {/* Product info */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-xl font-bold text-white">{auction.product?.productName}</h1>
              <StatusBadge status={auction.status} />
            </div>

            {auction.product?.description && (
              <p className="text-gray-400 text-sm mb-3">{auction.product.description}</p>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Condition</span>
                <p className="text-white">{auction.product?.condition ?? '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">Weight</span>
                <p className="text-white">{auction.product?.weightKg} kg</p>
              </div>
              <div>
                <span className="text-gray-500">Category</span>
                <p className="text-white">{auction.product?.category?.name ?? '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">Seller</span>
                <p className="text-white">{auction.seller?.username ?? '-'}</p>
              </div>
            </div>
          </div>

          {/* Bid history */}
          <div className="card">
            <h2 className="font-semibold text-white mb-3">Bid History ({bids.length})</h2>
            {bids.length === 0 ? (
              <p className="text-gray-500 text-sm">No bids yet. Be the first!</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {bids.map((bid, i) => (
                  <div key={bid.id} className={`flex items-center justify-between py-2 border-b border-gray-800 text-sm ${i === 0 ? 'text-indigo-400' : 'text-gray-300'}`}>
                    <div className="flex items-center gap-2">
                      {i === 0 && <span className="text-xs bg-indigo-900 text-indigo-400 px-2 py-0.5 rounded-full">Top</span>}
                      <span>{bid.bidder?.username ?? 'Anonymous'}</span>
                      {bid.isAutoBid && <span className="text-xs text-yellow-500">auto</span>}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(bid.amount)}</div>
                      <div className="text-xs text-gray-500">{new Date(bid.createdAt).toLocaleTimeString('th-TH')}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: bidding panel */}
        <div className="space-y-5">
          {/* Price info */}
          <div className="card text-center">
            {auction.status === 'ACTIVE' && (
              <div className="text-3xl font-mono font-bold text-orange-400 mb-1">{timer}</div>
            )}
            <div className="text-gray-400 text-sm mb-1">Current Price</div>
            <div className="text-3xl font-bold text-indigo-400 mb-3">{formatCurrency(auction.currentPrice)}</div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="bg-gray-800 rounded-lg p-2">
                <div className="text-gray-500">Start</div>
                <div className="text-white font-medium">{formatCurrency(auction.startPrice)}</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-2">
                <div className="text-gray-500">Min step</div>
                <div className="text-white font-medium">+{formatCurrency(auction.minBidStep)}</div>
              </div>
            </div>
          </div>

          {/* Bid form */}
          {auction.status === 'ACTIVE' && user && (
            <div className="card">
              <h2 className="font-semibold text-white mb-4">Place Bid</h2>
              <form onSubmit={handleBid} className="space-y-3">
                <div>
                  <label className="label">Bid Amount (min {formatCurrency(minBid)})</label>
                  <input
                    className="input"
                    type="number"
                    min={minBid}
                    step={auction.minBidStep}
                    placeholder={`${minBid}`}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    required
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={isAutoBid}
                    onChange={(e) => setIsAutoBid(e.target.checked)}
                    className="accent-indigo-500"
                  />
                  Auto-bid
                </label>

                {isAutoBid && (
                  <div>
                    <label className="label">Max Amount</label>
                    <input
                      className="input"
                      type="number"
                      min={minBid}
                      placeholder="Maximum you'll pay"
                      value={maxAmount}
                      onChange={(e) => setMaxAmount(e.target.value)}
                    />
                  </div>
                )}

                {bidError && <p className="text-red-400 text-sm">{bidError}</p>}
                {bidSuccess && <p className="text-green-400 text-sm">{bidSuccess}</p>}

                <button type="submit" className="btn-primary w-full" disabled={placing}>
                  {placing ? 'Placing...' : `Bid ${bidAmount ? formatCurrency(parseFloat(bidAmount) || 0) : ''}`}
                </button>
              </form>
            </div>
          )}

          {!user && auction.status === 'ACTIVE' && (
            <div className="card text-center">
              <p className="text-gray-400 text-sm mb-3">Sign in to place a bid</p>
              <a href="/login" className="btn-primary block">Sign In</a>
            </div>
          )}

          {/* Auction times */}
          <div className="card text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Start time</span>
              <span className="text-gray-300">{new Date(auction.startTime).toLocaleString('th-TH')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">End time</span>
              <span className="text-gray-300">{new Date(auction.endTime).toLocaleString('th-TH')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
