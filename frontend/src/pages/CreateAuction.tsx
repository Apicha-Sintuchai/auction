import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auctionApi } from '../api/auction';
import { productApi } from '../api/product';
import type { Product } from '../types';

function toLocalDatetimeValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CreateAuction() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedProductId = params.get('productId') ?? '';

  const [products, setProducts] = useState<Product[]>([]);
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 3600 * 1000);

  const [form, setForm] = useState({
    productId: preselectedProductId,
    startPrice: '',
    minBidStep: '',
    startTime: toLocalDatetimeValue(now),
    endTime: toLocalDatetimeValue(tomorrow),
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    productApi.getAll().then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await auctionApi.create({
        productId: form.productId,
        startPrice: parseFloat(form.startPrice),
        minBidStep: parseFloat(form.minBidStep),
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      });
      navigate(`/auctions/${res.data.id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Create Auction</h1>
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Product *</label>
            <select className="input" value={form.productId} onChange={set('productId')} required>
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.productName}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Don't have a product?{' '}
              <a href="/products/new" className="text-indigo-400 hover:underline">Create one first</a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Price (THB) *</label>
              <input className="input" type="number" min={1} value={form.startPrice} onChange={set('startPrice')} required />
            </div>
            <div>
              <label className="label">Min Bid Step (THB) *</label>
              <input className="input" type="number" min={1} value={form.minBidStep} onChange={set('minBidStep')} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time *</label>
              <input className="input" type="datetime-local" value={form.startTime} onChange={set('startTime')} required />
            </div>
            <div>
              <label className="label">End Time *</label>
              <input className="input" type="datetime-local" value={form.endTime} onChange={set('endTime')} required />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Creating...' : 'Create Auction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
