import { useEffect, useState } from 'react';
import { walletApi } from '../api/wallet';
import type { Wallet, Transaction } from '../types';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
}

function TxBadge({ type, status }: { type: string; status: string }) {
  const colors: Record<string, string> = {
    DEPOSIT: 'text-green-400',
    WITHDRAWAL: 'text-red-400',
    BID_HOLD: 'text-yellow-400',
    REFUND: 'text-blue-400',
  };
  return (
    <span className={colors[type] ?? 'text-gray-400'}>
      {type} <span className="text-gray-600 text-xs">({status})</span>
    </span>
  );
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState('');
  const [slipUrl, setSlipUrl] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const fetchWallet = () =>
    Promise.all([walletApi.get(), walletApi.getTransactions()]).then(([w, t]) => {
      setWallet(w.data);
      setTxs(t.data);
    }).finally(() => setLoading(false));

  useEffect(() => { fetchWallet(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    setSubmitting(true);
    try {
      if (tab === 'deposit') {
        await walletApi.deposit({ amount: parseFloat(amount), slipUrl: slipUrl || undefined });
        setMsg('Deposit request submitted. Waiting for admin approval.');
      } else {
        await walletApi.withdraw({ amount: parseFloat(amount), note: note || undefined });
        setMsg('Withdrawal request submitted.');
      }
      setAmount('');
      setSlipUrl('');
      setNote('');
      fetchWallet();
    } catch (e: any) {
      setErrMsg(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400 animate-pulse">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Wallet</h1>

      {/* Balance */}
      <div className="card text-center py-8">
        <div className="text-gray-400 text-sm mb-1">Available Balance</div>
        <div className="text-4xl font-bold text-indigo-400">{formatCurrency(wallet?.balance ?? 0)}</div>
      </div>

      {/* Deposit / Withdraw form */}
      <div className="card">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-gray-800 rounded-lg p-1 w-fit">
          {(['deposit', 'withdraw'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="label">Amount (THB)</label>
            <input
              className="input"
              type="number"
              min={1}
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {tab === 'deposit' && (
            <div>
              <label className="label">Slip URL (optional)</label>
              <input
                className="input"
                type="url"
                placeholder="https://..."
                value={slipUrl}
                onChange={(e) => setSlipUrl(e.target.value)}
              />
            </div>
          )}

          {tab === 'withdraw' && (
            <div>
              <label className="label">Note (optional)</label>
              <input
                className="input"
                placeholder="Withdrawal note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          )}

          {msg && <p className="text-green-400 text-sm">{msg}</p>}
          {errMsg && <p className="text-red-400 text-sm">{errMsg}</p>}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Submitting...' : tab === 'deposit' ? 'Request Deposit' : 'Request Withdrawal'}
          </button>
        </form>
      </div>

      {/* Transaction history */}
      <div className="card">
        <h2 className="font-semibold text-white mb-3">Transaction History</h2>
        {txs.length === 0 ? (
          <p className="text-gray-500 text-sm">No transactions yet.</p>
        ) : (
          <div className="space-y-2">
            {txs.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-800 text-sm">
                <div>
                  <TxBadge type={tx.type} status={tx.status} />
                  {tx.note && <div className="text-gray-500 text-xs">{tx.note}</div>}
                  <div className="text-gray-600 text-xs">{new Date(tx.createdAt).toLocaleString('th-TH')}</div>
                </div>
                <div className="text-right">
                  <div className={`font-semibold ${tx.type === 'DEPOSIT' || tx.type === 'REFUND' ? 'text-green-400' : 'text-red-400'}`}>
                    {tx.type === 'DEPOSIT' || tx.type === 'REFUND' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </div>
                  <div className="text-gray-500 text-xs">bal: {formatCurrency(tx.balanceAfter)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
