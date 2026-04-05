import { useEffect, useState } from 'react';
import { ticketApi } from '../api/ticket';

const statusLabel: Record<string, string> = {
  OPEN: 'เปิด',
  IN_PROGRESS: 'กำลังดำเนินการ',
  CLOSED: 'ปิด',
};

const statusColor: Record<string, string> = {
  OPEN: 'text-yellow-400 bg-yellow-900',
  IN_PROGRESS: 'text-blue-400 bg-blue-900',
  CLOSED: 'text-zinc-400 bg-zinc-800',
};

export default function Tickets() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => ticketApi.getAll().then((r) => setTickets(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await ticketApi.create({ subject, message });
      setMsg('ส่ง Ticket สำเร็จ');
      setSubject('');
      setMessage('');
      setShowForm(false);
      load();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">แจ้งปัญหา / Ticket</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary btn-sm">
          {showForm ? 'ยกเลิก' : '+ สร้าง Ticket'}
        </button>
      </div>

      {msg && (
        <div className="mb-4 bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm px-3 py-2 rounded-lg flex justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-zinc-500 hover:text-white">✕</button>
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="card mb-6 space-y-3">
          <h2 className="font-semibold text-white">สร้าง Ticket ใหม่</h2>
          <div>
            <label className="label">หัวข้อ</label>
            <input
              className="input"
              placeholder="หัวข้อปัญหา"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">รายละเอียด</label>
            <textarea
              className="input resize-none h-28"
              placeholder="อธิบายปัญหาให้ละเอียด..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'กำลังส่ง...' : 'ส่ง Ticket'}
          </button>
        </form>
      )}

      {loading && <div className="text-zinc-500 animate-pulse text-center py-10">Loading...</div>}

      {!loading && tickets.length === 0 && (
        <div className="card text-center py-16 text-zinc-500">ยังไม่มี Ticket</div>
      )}

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-white">{t.subject}</div>
                <div className="text-sm text-zinc-400 mt-1 line-clamp-2">{t.message}</div>
                {t.order && (
                  <div className="text-xs text-zinc-600 mt-1">Order: {t.order.id}</div>
                )}
                <div className="text-xs text-zinc-600 mt-1">
                  {new Date(t.createdAt).toLocaleString('th-TH')}
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${statusColor[t.status] ?? 'text-zinc-400 bg-zinc-800'}`}>
                {statusLabel[t.status] ?? t.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
