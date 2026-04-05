import { useEffect, useState } from 'react';
import { userApi } from '../api/user';
import { auctionApi } from '../api/auction';
import { walletApi } from '../api/wallet';
import { categoryApi } from '../api/category';
import { orderApi } from '../api/order';
import { ticketApi } from '../api/ticket';
import { shippingApi } from '../api/shipping';
import { reportApi } from '../api/report';
import { productApi } from '../api/product';
import type { User, Auction, Category, Product } from '../types';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

type AdminTab = 'users' | 'auctions' | 'transactions' | 'categories' | 'orders' | 'tickets' | 'shipping' | 'commission' | 'reports' | 'products';

export default function Admin() {
  const [tab, setTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [carriers, setCarriers] = useState<any[]>([]);
  const [carrierRates, setCarrierRates] = useState<Record<string, any[]>>({});
  const [newCarrierName, setNewCarrierName] = useState('');
  const [newRate, setNewRate] = useState({ carrierId: '', minWeightKg: '', maxWeightKg: '', price: '' });
  const [commission, setCommission] = useState<any | null>(null);
  const [newCommission, setNewCommission] = useState('');
  const [reports, setReports] = useState<{ revenue: any[]; categories: any[]; shippingIssues: any[]; deposits: any[] } | null>(null);
  const [submissions, setSubmissions] = useState<Product[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [adminNoteMap, setAdminNoteMap] = useState<Record<string, string>>({});
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [reportsLoading, setReportsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadUsers = () => userApi.getAllUsers().then((r) => setUsers(r.data));
  const loadAuctions = () => auctionApi.getAll().then((r) => setAuctions(r.data));
  const loadCategories = () => categoryApi.getAll().then((r) => setCategories(r.data));
  const loadTransactions = () => {
    setTxLoading(true);
    return walletApi.getPendingTransactions()
      .then((r) => setTransactions(r.data))
      .finally(() => setTxLoading(false));
  };
  const loadOrders = () => orderApi.getAllAdmin().then((r) => setOrders(r.data));
  const loadTickets = () => ticketApi.getAllAdmin().then((r) => setTickets(r.data));
  const loadCarriers = () => shippingApi.getCarriers().then((r) => setCarriers(r.data));
  const loadCommission = () => fetch('/api/admin/commission', { credentials: 'include' })
    .then((r) => r.json()).then(setCommission).catch(() => {});
  const loadSubmissions = () => {
    setSubmissionsLoading(true);
    return productApi.getAllSubmissions()
      .then((r) => setSubmissions(r.data))
      .finally(() => setSubmissionsLoading(false));
  };

  const reviewSubmission = async (id: string, approve: boolean) => {
    try {
      await productApi.reviewSubmission(id, { approve, adminNote: adminNoteMap[id] });
      setMsg(approve ? 'อนุมัติสินค้าแล้ว' : 'ปฏิเสธสินค้าแล้ว');
      loadSubmissions();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  const updateUserRole = async (id: string, role: 'BUYER' | 'SELLER' | 'ADMIN') => {
    try {
      await userApi.updateRole(id, role);
      setMsg(`เปลี่ยน role เป็น ${role} แล้ว`);
      loadUsers();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  const loadReports = async () => {
    setReportsLoading(true);
    const [rev, cat, ship, dep] = await Promise.all([
      reportApi.revenue(), reportApi.categories(), reportApi.shippingIssues(), reportApi.deposits(),
    ]);
    setReports({ revenue: rev.data, categories: cat.data, shippingIssues: ship.data, deposits: dep.data });
    setReportsLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([loadUsers(), loadAuctions(), loadCategories()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'transactions') loadTransactions();
    if (tab === 'orders') loadOrders();
    if (tab === 'tickets') loadTickets();
    if (tab === 'shipping') loadCarriers();
    if (tab === 'commission') loadCommission();
    if (tab === 'reports') loadReports();
    if (tab === 'products') loadSubmissions();
  }, [tab]);

  const approveKyc = async (id: string, approve: boolean) => {
    await userApi.approveKyc(id, approve);
    setMsg(approve ? 'อนุมัติ KYC แล้ว' : 'ปฏิเสธ KYC แล้ว');
    loadUsers();
  };

  const updateAuctionStatus = async (id: string, status: string) => {
    await auctionApi.updateStatus(id, status);
    setMsg('อัปเดต status แล้ว');
    loadAuctions();
  };

  const approveTransaction = async (id: string, approve: boolean) => {
    try {
      await walletApi.approveTransaction(id, approve);
      setMsg(approve ? 'อนุมัติรายการแล้ว' : 'ปฏิเสธรายการแล้ว');
      loadTransactions();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await categoryApi.create({ name: newCategory.trim() });
    setNewCategory('');
    setMsg('เพิ่ม category แล้ว');
    loadCategories();
  };

  const deleteCategory = async (id: string) => {
    await categoryApi.delete(id);
    setMsg('ลบ category แล้ว');
    loadCategories();
  };

  const updateOrderStatus = async (id: string, status: string) => {
    await orderApi.updateStatus(id, status);
    setMsg('อัปเดต order แล้ว');
    loadOrders();
  };

  const submitTracking = async (orderId: string) => {
    if (!trackingNumber.trim()) return setMsg('กรุณากรอกเลข tracking');
    try {
      await orderApi.setTracking(orderId, { trackingNumber: trackingNumber.trim(), trackingUrl: trackingUrl.trim() || undefined });
      setMsg('บันทึก tracking และแจ้ง user แล้ว');
      setTrackingOrderId(null);
      setTrackingNumber('');
      setTrackingUrl('');
      loadOrders();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  const updateTicketStatus = async (id: string, status: string) => {
    await ticketApi.updateStatus(id, status);
    setMsg('อัปเดต ticket แล้ว');
    loadTickets();
  };

  const addCarrier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCarrierName.trim()) return;
    await shippingApi.addCarrier({ name: newCarrierName.trim() });
    setNewCarrierName('');
    setMsg('เพิ่มบริษัทขนส่งแล้ว');
    loadCarriers();
  };

  const loadRates = async (carrierId: string) => {
    if (carrierRates[carrierId]) return;
    const r = await shippingApi.getRates(carrierId);
    setCarrierRates((prev) => ({ ...prev, [carrierId]: r.data }));
  };

  const addRate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await shippingApi.addRate({
        carrierId: newRate.carrierId,
        minWeightKg: parseFloat(newRate.minWeightKg),
        maxWeightKg: parseFloat(newRate.maxWeightKg),
        price: parseFloat(newRate.price),
      });
      setNewRate({ carrierId: '', minWeightKg: '', maxWeightKg: '', price: '' });
      setCarrierRates({});
      setMsg('เพิ่ม rate แล้ว');
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  const setCommissionRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const pct = parseFloat(newCommission);
    if (isNaN(pct) || pct < 0 || pct > 100) return setMsg('กรอก % ที่ถูกต้อง (0-100)');
    await fetch('/api/admin/commission', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ percentage: pct }),
    });
    setNewCommission('');
    setMsg('ตั้งค่า commission แล้ว');
    loadCommission();
  };

  const tabs: { key: AdminTab; label: string; count?: number }[] = [
    { key: 'users', label: 'Users', count: users.length },
    { key: 'products', label: 'Products', count: submissions.filter(s => s.submissionStatus === 'PENDING_REVIEW').length },
    { key: 'auctions', label: 'Auctions', count: auctions.length },
    { key: 'transactions', label: 'Transactions', count: transactions.filter(t => t.status === 'PENDING').length },
    { key: 'orders', label: 'Orders', count: orders.length },
    { key: 'tickets', label: 'Tickets', count: tickets.filter(t => t.status === 'OPEN').length },
    { key: 'categories', label: 'Categories' },
    { key: 'shipping', label: 'Shipping' },
    { key: 'commission', label: 'Commission' },
    { key: 'reports', label: 'Reports' },
  ];

  const txTypeLabel: Record<string, string> = {
    DEPOSIT: 'ฝากเงิน', WITHDRAWAL: 'ถอนเงิน', BID_HOLD: 'อายัดเงิน',
    BID_REFUND: 'คืนเงิน', PAYMENT: 'ชำระเงิน',
  };

  const orderStatusOptions = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const ticketStatusOptions = ['OPEN', 'IN_PROGRESS', 'CLOSED'];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>

      {msg && (
        <div className="mb-4 bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm px-3 py-2 rounded-lg flex justify-between items-center">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-zinc-500 hover:text-white">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-zinc-900 rounded-lg p-1 border border-zinc-800 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setMsg(''); }}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
              tab === t.key ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? 'bg-red-800' : 'bg-zinc-700'}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && <div className="text-zinc-500 animate-pulse py-10 text-center">Loading...</div>}

      {/* ── Users ── */}
      {!loading && tab === 'users' && (
        <div className="space-y-3">
          {users.length === 0 && <p className="text-zinc-500 text-center py-10">ไม่มีผู้ใช้</p>}
          {users.map((u) => (
            <div key={u.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-white">{u.username}</div>
                  <div className="text-zinc-500 text-sm">{u.email}</div>
                  <div className="text-xs mt-0.5 flex gap-3">
                    <span>Role: <span className={
                      u.role === 'ADMIN' ? 'text-red-400' :
                      u.role === 'SELLER' ? 'text-green-400' : 'text-zinc-400'
                    }>{u.role}</span></span>
                    <span>KYC: <span className={
                      u.kycStatus === 'APPROVED' ? 'text-green-400' :
                      u.kycStatus === 'PENDING' ? 'text-yellow-400' :
                      'text-red-400'
                    }>{u.kycStatus}</span></span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end shrink-0">
                  {/* Role management */}
                  <div className="flex gap-1">
                    {(['BUYER', 'SELLER', 'ADMIN'] as const).map((role) => (
                      <button
                        key={role}
                        onClick={() => updateUserRole(u.id, role)}
                        disabled={u.role === role}
                        className={`text-xs px-2 py-1 rounded font-medium transition-colors ${
                          u.role === role
                            ? 'bg-zinc-700 text-zinc-500 cursor-default'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  {/* KYC management */}
                  {u.kycStatus === 'PENDING' && (
                    <div className="flex gap-2">
                      <button onClick={() => approveKyc(u.id, true)} className="btn-primary btn-sm text-xs">Approve KYC</button>
                      <button onClick={() => approveKyc(u.id, false)} className="btn-danger btn-sm text-xs">Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Products (Submissions) ── */}
      {tab === 'products' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-white">สินค้าที่ส่งมาฝากประมูล</h2>
            <button onClick={loadSubmissions} className="btn-secondary btn-sm text-xs">↻ Refresh</button>
          </div>
          {submissionsLoading && <div className="text-zinc-500 animate-pulse text-center py-10">Loading...</div>}
          {!submissionsLoading && submissions.length === 0 && (
            <div className="card text-center py-10 text-zinc-500">ยังไม่มีสินค้าที่ส่งมา</div>
          )}
          {!submissionsLoading && submissions.map((p) => (
            <div key={p.id} className="card space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white">{p.productName}</div>
                  <div className="text-zinc-500 text-xs mt-0.5">
                    Seller: {p.seller?.username ?? '-'} · {p.category?.name ?? '-'} · {p.weightKg} kg
                  </div>
                  {p.trackingNumber && (
                    <div className="text-xs text-indigo-400 font-mono mt-0.5">
                      Tracking: {p.trackingNumber}
                    </div>
                  )}
                  {p.submissionNote && (
                    <div className="text-xs text-zinc-400 mt-0.5">หมายเหตุ: {p.submissionNote}</div>
                  )}
                  {p.adminNote && (
                    <div className="text-xs text-yellow-400 mt-0.5">Admin note: {p.adminNote}</div>
                  )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${
                  p.submissionStatus === 'APPROVED' ? 'bg-green-900 text-green-400' :
                  p.submissionStatus === 'PENDING_REVIEW' ? 'bg-yellow-900 text-yellow-400' :
                  p.submissionStatus === 'REJECTED' ? 'bg-red-900 text-red-400' :
                  'bg-zinc-800 text-zinc-500'
                }`}>
                  {p.submissionStatus}
                </span>
              </div>

              {/* Images preview */}
              {p.images && p.images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {p.images.map((img: any) => (
                    <img key={img.id} src={img.imageUrl} alt="" className="w-16 h-16 object-cover rounded-lg border border-zinc-700 shrink-0" />
                  ))}
                </div>
              )}

              {/* Review actions for PENDING_REVIEW */}
              {p.submissionStatus === 'PENDING_REVIEW' && (
                <div className="border-t border-zinc-800 pt-3 space-y-2">
                  <div>
                    <label className="label">หมายเหตุถึง seller (ไม่บังคับ)</label>
                    <input
                      className="input text-sm"
                      placeholder="เช่น ได้รับสินค้าแล้ว สภาพดี"
                      value={adminNoteMap[p.id] ?? ''}
                      onChange={(e) => setAdminNoteMap((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => reviewSubmission(p.id, true)} className="btn-primary btn-sm text-xs">
                      อนุมัติ (Approve)
                    </button>
                    <button onClick={() => reviewSubmission(p.id, false)} className="btn-danger btn-sm text-xs">
                      ปฏิเสธ (Reject)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Auctions ── */}
      {!loading && tab === 'auctions' && (
        <div className="space-y-3">
          {auctions.length === 0 && <p className="text-zinc-500 text-center py-10">ไม่มี auction</p>}
          {auctions.map((a) => (
            <div key={a.id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold text-white text-sm truncate">{a.product?.productName ?? a.productId}</div>
                <div className="text-zinc-500 text-xs">{a.status} · {formatCurrency(a.currentPrice)}</div>
              </div>
              <select
                className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-2 py-1 shrink-0"
                value={a.status}
                onChange={(e) => updateAuctionStatus(a.id, e.target.value)}
              >
                {['PENDING', 'ACTIVE', 'ENDED', 'CANCELLED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* ── Transactions ── */}
      {tab === 'transactions' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-white">รายการรอดำเนินการ</h2>
            <button onClick={loadTransactions} className="btn-secondary btn-sm text-xs">↻ Refresh</button>
          </div>
          {txLoading && <div className="text-zinc-500 animate-pulse text-center py-10">Loading...</div>}
          {!txLoading && transactions.length === 0 && (
            <div className="card text-center py-10 text-zinc-500">ไม่มีรายการ pending</div>
          )}
          {!txLoading && transactions.map((tx) => (
            <div key={tx.id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold text-white text-sm">
                  {txTypeLabel[tx.type] ?? tx.type}
                  <span className="ml-2 text-red-400">{formatCurrency(tx.amount)}</span>
                </div>
                <div className="text-zinc-500 text-xs mt-0.5">
                  👤 {tx.wallet?.user?.username ?? '-'}
                  {tx.note && <span className="ml-2">{tx.note}</span>}
                  {tx.slipUrl && (
                    <a href={tx.slipUrl} target="_blank" rel="noreferrer" className="ml-2 text-red-400 underline">ดูสลิป</a>
                  )}
                </div>
                <div className="text-zinc-600 text-xs">{new Date(tx.createdAt).toLocaleString('th-TH')}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => approveTransaction(tx.id, true)} className="btn-primary btn-sm text-xs">อนุมัติ</button>
                <button onClick={() => approveTransaction(tx.id, false)} className="btn-danger btn-sm text-xs">ปฏิเสธ</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Orders (Admin) ── */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-white">คำสั่งซื้อทั้งหมด</h2>
            <button onClick={loadOrders} className="btn-secondary btn-sm text-xs">↻ Refresh</button>
          </div>
          {orders.length === 0 && <div className="card text-center py-10 text-zinc-500">ไม่มีคำสั่งซื้อ</div>}
          {orders.map((o) => (
            <div key={o.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white text-sm truncate">
                    {o.auction?.product?.productName ?? o.id}
                  </div>
                  <div className="text-zinc-500 text-xs mt-0.5">
                    👤 {o.buyer?.username ?? '-'} · {formatCurrency(o.totalAmount ?? 0)}
                  </div>
                  {o.shippingAddress && (
                    <div className="text-xs text-zinc-600 mt-0.5">
                      📍 {o.shippingAddress.houseNumber} {o.shippingAddress.road} {o.shippingAddress.subDistrict} {o.shippingAddress.district} {o.shippingAddress.province}
                    </div>
                  )}
                  {o.carrier && (
                    <div className="text-xs text-zinc-600">🚚 {o.carrier.name}</div>
                  )}
                  {o.trackingNumber && (
                    <div className="text-xs text-indigo-400 font-mono mt-0.5">Tracking: {o.trackingNumber}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-2 py-1"
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                  >
                    {orderStatusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {o.status === 'CONFIRMED' && !o.trackingNumber && (
                    <button
                      onClick={() => { setTrackingOrderId(o.id); setTrackingNumber(''); setTrackingUrl(''); }}
                      className="btn-primary btn-sm text-xs whitespace-nowrap"
                    >
                      กรอก Tracking
                    </button>
                  )}
                </div>
              </div>

              {/* Tracking form */}
              {trackingOrderId === o.id && (
                <div className="mt-3 border-t border-zinc-800 pt-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="label">เลข Tracking *</label>
                      <input
                        className="input text-sm"
                        placeholder="เช่น TH123456789"
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label">URL ติดตาม (ถ้ามี)</label>
                      <input
                        className="input text-sm"
                        placeholder="https://..."
                        value={trackingUrl}
                        onChange={(e) => setTrackingUrl(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => submitTracking(o.id)} className="btn-primary btn-sm text-xs">
                      ยืนยัน + แจ้ง User
                    </button>
                    <button onClick={() => setTrackingOrderId(null)} className="btn-secondary btn-sm text-xs">
                      ยกเลิก
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Tickets (Admin) ── */}
      {tab === 'tickets' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-white">Tickets ทั้งหมด</h2>
            <button onClick={loadTickets} className="btn-secondary btn-sm text-xs">↻ Refresh</button>
          </div>
          {tickets.length === 0 && <div className="card text-center py-10 text-zinc-500">ไม่มี ticket</div>}
          {tickets.map((t) => (
            <div key={t.id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold text-white text-sm">{t.subject}</div>
                <div className="text-zinc-500 text-xs mt-0.5 line-clamp-1">{t.message}</div>
                <div className="text-zinc-600 text-xs">{new Date(t.createdAt).toLocaleString('th-TH')}</div>
              </div>
              <select
                className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-2 py-1 shrink-0"
                value={t.status}
                onChange={(e) => updateTicketStatus(t.id, e.target.value)}
              >
                {ticketStatusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* ── Categories ── */}
      {!loading && tab === 'categories' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold text-white mb-3">เพิ่ม Category</h2>
            <form onSubmit={addCategory} className="flex gap-3">
              <input
                className="input"
                placeholder="ชื่อ category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary whitespace-nowrap">เพิ่ม</button>
            </form>
          </div>
          <div className="space-y-2">
            {categories.length === 0 && <p className="text-zinc-500 text-center">ยังไม่มี category</p>}
            {categories.map((c) => (
              <div key={c.id} className="card flex justify-between items-center">
                <span className="text-white font-medium">{c.name}</span>
                <button onClick={() => deleteCategory(c.id)} className="text-red-400 hover:text-red-300 text-sm">ลบ</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Shipping ── */}
      {tab === 'shipping' && (
        <div className="space-y-6">
          {/* Add carrier */}
          <div className="card">
            <h2 className="font-semibold text-white mb-3">เพิ่มบริษัทขนส่ง</h2>
            <form onSubmit={addCarrier} className="flex gap-3">
              <input
                className="input"
                placeholder="ชื่อบริษัทขนส่ง (เช่น Kerry, Flash)"
                value={newCarrierName}
                onChange={(e) => setNewCarrierName(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary whitespace-nowrap">เพิ่ม</button>
            </form>
          </div>

          {/* Carrier list + rates */}
          <div className="space-y-3">
            <h2 className="font-semibold text-white">บริษัทขนส่งทั้งหมด</h2>
            {carriers.length === 0 && <p className="text-zinc-500">ยังไม่มีบริษัทขนส่ง</p>}
            {carriers.map((c) => (
              <div key={c.id} className="card">
                <button
                  className="font-medium text-white w-full text-left"
                  onClick={() => loadRates(c.id)}
                >
                  {c.name} <span className="text-zinc-500 text-xs ml-1">คลิกดู rates</span>
                </button>
                {carrierRates[c.id] && (
                  <div className="mt-2 space-y-1">
                    {carrierRates[c.id].length === 0 && <p className="text-zinc-500 text-xs">ยังไม่มี rate</p>}
                    {carrierRates[c.id].map((r: any) => (
                      <div key={r.id} className="text-xs text-zinc-400 flex gap-4">
                        <span>{r.minWeightKg}–{r.maxWeightKg} kg</span>
                        <span>{formatCurrency(r.price)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add rate */}
          {carriers.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-white mb-3">เพิ่มอัตราค่าส่ง</h2>
              <form onSubmit={addRate} className="space-y-3">
                <select
                  className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 w-full"
                  value={newRate.carrierId}
                  onChange={(e) => setNewRate({ ...newRate, carrierId: e.target.value })}
                  required
                >
                  <option value="">เลือกบริษัทขนส่ง</option>
                  {carriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="label">น้ำหนักขั้นต่ำ (kg)</label>
                    <input className="input" type="number" step="0.1" value={newRate.minWeightKg}
                      onChange={(e) => setNewRate({ ...newRate, minWeightKg: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">น้ำหนักสูงสุด (kg)</label>
                    <input className="input" type="number" step="0.1" value={newRate.maxWeightKg}
                      onChange={(e) => setNewRate({ ...newRate, maxWeightKg: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">ราคา (บาท)</label>
                    <input className="input" type="number" value={newRate.price}
                      onChange={(e) => setNewRate({ ...newRate, price: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn-primary">เพิ่ม Rate</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── Commission ── */}
      {tab === 'commission' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold text-white mb-3">Commission Rate ปัจจุบัน</h2>
            {commission ? (
              <div className="text-3xl font-bold text-red-400">{commission.percentage}%</div>
            ) : (
              <p className="text-zinc-500">ยังไม่ได้ตั้งค่า</p>
            )}
          </div>
          <div className="card">
            <h2 className="font-semibold text-white mb-3">ตั้งค่า Commission ใหม่</h2>
            <form onSubmit={setCommissionRate} className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="label">เปอร์เซ็นต์ (%)</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="เช่น 5"
                  value={newCommission}
                  onChange={(e) => setNewCommission(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap">บันทึก</button>
            </form>
          </div>
        </div>
      )}

      {/* ── Reports ── */}
      {tab === 'reports' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">รายงาน</h2>
            <button onClick={loadReports} className="btn-secondary btn-sm text-xs">↻ Refresh</button>
          </div>

          {reportsLoading && <div className="text-zinc-500 animate-pulse text-center py-10">Loading...</div>}

          {reports && (
            <>
              {/* Revenue */}
              <div className="card">
                <h3 className="font-semibold text-white mb-3">รายได้จาก Commission (รายเดือน)</h3>
                {reports.revenue.length === 0 && <p className="text-zinc-500 text-sm">ยังไม่มีข้อมูล</p>}
                <div className="space-y-2">
                  {reports.revenue.map((r: any) => (
                    <div key={r.month} className="flex justify-between text-sm">
                      <span className="text-zinc-400">{r.month}</span>
                      <div className="flex gap-4">
                        <span className="text-zinc-500">{r.orders} orders</span>
                        <span className="text-green-400 font-semibold">{formatCurrency(r.revenue)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="card">
                <h3 className="font-semibold text-white mb-3">สินค้าประมูลยอดนิยม (แยก Category)</h3>
                {reports.categories.length === 0 && <p className="text-zinc-500 text-sm">ยังไม่มีข้อมูล</p>}
                <div className="space-y-2">
                  {reports.categories.map((c: any) => (
                    <div key={c.categoryName} className="flex justify-between text-sm">
                      <span className="text-zinc-300">{c.categoryName}</span>
                      <div className="flex gap-4">
                        <span className="text-zinc-500">{c.totalAuctions} auctions</span>
                        <span className="text-indigo-400">{c.totalBids} bids</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping issues */}
              <div className="card">
                <h3 className="font-semibold text-white mb-3">ปัญหาการขนส่ง (Orders ที่มี Claim)</h3>
                {reports.shippingIssues.length === 0 && <p className="text-zinc-500 text-sm">ไม่มีปัญหา</p>}
                <div className="space-y-2">
                  {reports.shippingIssues.map((o: any) => (
                    <div key={o.orderId} className="text-sm border-b border-zinc-800 pb-2">
                      <div className="text-white">{o.productName}</div>
                      <div className="text-zinc-500 text-xs">
                        {o.carrier} · {o.status} · {o.claimsCount} claim · {new Date(o.createdAt).toLocaleDateString('th-TH')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deposits */}
              <div className="card">
                <h3 className="font-semibold text-white mb-3">ยอดฝาก/ถอน (30 วันล่าสุด)</h3>
                {reports.deposits.length === 0 && <p className="text-zinc-500 text-sm">ยังไม่มีข้อมูล</p>}
                <div className="space-y-2">
                  {reports.deposits.map((d: any) => (
                    <div key={d.date} className="flex justify-between text-sm">
                      <span className="text-zinc-400">{d.date}</span>
                      <div className="flex gap-4">
                        <span className="text-green-400">+{formatCurrency(d.deposits)} ({d.depositCount})</span>
                        <span className="text-red-400">-{formatCurrency(d.withdrawals)} ({d.withdrawalCount})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
