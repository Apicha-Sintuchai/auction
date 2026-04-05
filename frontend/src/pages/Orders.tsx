import { useEffect, useState } from 'react';
import { orderApi } from '../api/order';
import { userApi } from '../api/user';
import { shippingApi } from '../api/shipping';
import type { Address } from '../types';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

const statusLabel: Record<string, string> = {
  PENDING: 'รอกรอกที่อยู่จัดส่ง',
  CONFIRMED: 'ยืนยันแล้ว',
  SHIPPED: 'จัดส่งแล้ว',
  DELIVERED: 'ได้รับแล้ว',
  CANCELLED: 'ยกเลิก',
};

const statusColor: Record<string, string> = {
  PENDING: 'text-yellow-400 bg-yellow-900',
  CONFIRMED: 'text-blue-400 bg-blue-900',
  SHIPPED: 'text-indigo-400 bg-indigo-900',
  DELIVERED: 'text-green-400 bg-green-900',
  CANCELLED: 'text-red-400 bg-red-900',
};

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [carriers, setCarriers] = useState<any[]>([]);
  const [settingAddress, setSettingAddress] = useState<string | null>(null); // orderId
  const [selectedAddr, setSelectedAddr] = useState('');
  const [selectedCarrier, setSelectedCarrier] = useState('');
  const [claimOrderId, setClaimOrderId] = useState<string | null>(null);
  const [claimDesc, setClaimDesc] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => orderApi.getAll()
    .then((r) => setOrders(r.data))
    .finally(() => setLoading(false));

  useEffect(() => {
    load();
    userApi.getAddresses().then((r) => setAddresses(r.data)).catch(() => {});
    shippingApi.getCarriers().then((r) => setCarriers(r.data)).catch(() => {});
  }, []);

  const confirmAddress = async (orderId: string) => {
    if (!selectedAddr || !selectedCarrier) return setMsg('กรุณาเลือกที่อยู่และบริษัทขนส่ง');
    setSaving(true);
    try {
      await orderApi.setAddress(orderId, { addressId: selectedAddr, carrierId: selectedCarrier });
      setMsg('บันทึกที่อยู่จัดส่งแล้ว');
      setSettingAddress(null);
      setSelectedAddr('');
      setSelectedCarrier('');
      load();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  const submitClaim = async (orderId: string) => {
    if (!claimDesc.trim()) return;
    setSaving(true);
    try {
      await orderApi.openClaim(orderId, { description: claimDesc });
      setMsg('แจ้งปัญหาสำเร็จ');
      setClaimOrderId(null);
      setClaimDesc('');
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-zinc-500 animate-pulse">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">คำสั่งซื้อของฉัน</h1>

      {msg && (
        <div className="mb-4 bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm px-3 py-2 rounded-lg flex justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-zinc-500 hover:text-white">✕</button>
        </div>
      )}

      {orders.length === 0 && (
        <div className="card text-center py-16 text-zinc-500">ยังไม่มีคำสั่งซื้อ</div>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const img = order.auction?.product?.images?.[0]?.imageUrl;
          const needsAddress = order.status === 'PENDING' && !order.shippingAddressId;

          return (
            <div key={order.id} className={`card ${needsAddress ? 'border border-yellow-700' : ''}`}>
              <div className="flex gap-4">
                {/* Product image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-zinc-800 shrink-0 flex items-center justify-center">
                  {img ? (
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">📦</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="font-semibold text-white truncate">
                      {order.auction?.product?.productName ?? 'สินค้า'}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${statusColor[order.status] ?? 'text-zinc-400 bg-zinc-800'}`}>
                      {statusLabel[order.status] ?? order.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 text-sm text-zinc-400">
                    <div>ราคาสินค้า: <span className="text-white">{formatCurrency(order.productPrice ?? 0)}</span></div>
                    <div>ค่าธรรมเนียม: <span className="text-white">{formatCurrency(order.commissionFee ?? 0)}</span></div>
                    <div>ค่าจัดส่ง: <span className="text-white">{formatCurrency(order.shippingFee ?? 0)}</span></div>
                    <div className="font-semibold text-red-400">รวม: {formatCurrency(order.totalAmount ?? 0)}</div>
                  </div>

                  {/* Address */}
                  {order.shippingAddress && (
                    <div className="mt-2 text-xs text-zinc-500">
                      📍 {order.shippingAddress.houseNumber} {order.shippingAddress.road} {order.shippingAddress.subDistrict} {order.shippingAddress.district} {order.shippingAddress.province}
                    </div>
                  )}

                  {/* Carrier */}
                  {order.carrier && (
                    <div className="text-xs text-zinc-500">🚚 {order.carrier.name}</div>
                  )}

                  {/* Tracking */}
                  {order.trackingNumber && (
                    <div className="mt-1 text-xs text-zinc-400">
                      Tracking: <span className="text-indigo-400 font-mono">{order.trackingNumber}</span>
                      {order.trackingUrl && (
                        <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="ml-2 text-red-400 underline">
                          ติดตามพัสดุ
                        </a>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-zinc-600 mt-1">
                    {new Date(order.createdAt).toLocaleString('th-TH')}
                  </div>
                </div>
              </div>

              {/* ── กรอกที่อยู่จัดส่ง (PENDING + ยังไม่มี address) ── */}
              {needsAddress && (
                <div className="mt-4 border-t border-yellow-800 pt-4">
                  <p className="text-yellow-400 text-sm font-medium mb-3">⚠️ กรุณากรอกที่อยู่จัดส่งเพื่อดำเนินการต่อ</p>

                  {settingAddress === order.id ? (
                    <div className="space-y-3">
                      {addresses.length === 0 ? (
                        <p className="text-zinc-500 text-sm">
                          ยังไม่มีที่อยู่ —{' '}
                          <a href="/profile" className="text-red-400 underline">เพิ่มที่อยู่ใน Profile</a>
                        </p>
                      ) : (
                        <>
                          <div>
                            <label className="label">ที่อยู่จัดส่ง</label>
                            <select
                              className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 w-full"
                              value={selectedAddr}
                              onChange={(e) => setSelectedAddr(e.target.value)}
                            >
                              <option value="">เลือกที่อยู่</option>
                              {addresses.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.houseNumber} {a.road} {a.subDistrict} {a.district} {a.province} {a.postalCode}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="label">บริษัทขนส่ง</label>
                            <select
                              className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 w-full"
                              value={selectedCarrier}
                              onChange={(e) => setSelectedCarrier(e.target.value)}
                            >
                              <option value="">เลือกบริษัทขนส่ง</option>
                              {carriers.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => confirmAddress(order.id)}
                              className="btn-primary btn-sm text-xs"
                              disabled={saving}
                            >
                              {saving ? 'กำลังบันทึก...' : 'ยืนยันที่อยู่'}
                            </button>
                            <button onClick={() => setSettingAddress(null)} className="btn-secondary btn-sm text-xs">
                              ยกเลิก
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setSettingAddress(order.id)}
                      className="btn-primary btn-sm text-sm"
                    >
                      กรอกที่อยู่จัดส่ง
                    </button>
                  )}
                </div>
              )}

              {/* ── เคลมสินค้า (DELIVERED) ── */}
              {order.status === 'DELIVERED' && (
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  {claimOrderId === order.id ? (
                    <div className="space-y-2">
                      <textarea
                        className="input resize-none h-20 text-sm"
                        placeholder="อธิบายปัญหาที่พบ (อย่างน้อย 10 ตัวอักษร)..."
                        value={claimDesc}
                        onChange={(e) => setClaimDesc(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => submitClaim(order.id)}
                          className="btn-primary btn-sm text-xs"
                          disabled={saving || claimDesc.length < 10}
                        >
                          ส่งการเคลม
                        </button>
                        <button onClick={() => setClaimOrderId(null)} className="btn-secondary btn-sm text-xs">
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setClaimOrderId(order.id)} className="text-red-400 hover:text-red-300 text-sm">
                      แจ้งปัญหา / เคลมสินค้า
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
