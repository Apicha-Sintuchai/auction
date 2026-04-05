import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef, useState } from 'react';
import { notificationApi } from '../api/notification';
import type { Notification } from '../types';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.isRead).length;

  const loadNotifs = () => {
    if (!user) return;
    notificationApi.getAll().then((r) => setNotifications(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadNotifs();
    const interval = setInterval(loadNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // ปิด dropdown เมื่อคลิกนอก
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const markAllRead = async () => {
    await notificationApi.markAllRead();
    loadNotifs();
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'text-red-400 font-semibold'
      : 'text-zinc-400 hover:text-white transition-colors';

  return (
    <nav className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-white flex items-center gap-2">
          <span className="text-2xl">🔨</span>
          <span className="text-red-500">Auction</span>Hub
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          <NavLink to="/" className={navClass} end>Auctions</NavLink>
          {user && <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>}
          {user && <NavLink to="/wallet" className={navClass}>Wallet</NavLink>}
          {user && <NavLink to="/orders" className={navClass}>Orders</NavLink>}
          {user && <NavLink to="/tickets" className={navClass}>Tickets</NavLink>}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navClass}>Admin</NavLink>
          )}
        </div>

        {/* Right */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {/* Notification bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) loadNotifs(); }}
                  className="relative text-zinc-400 hover:text-white p-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unread > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
                      <span className="text-sm font-semibold text-white">การแจ้งเตือน</span>
                      {unread > 0 && (
                        <button onClick={markAllRead} className="text-xs text-red-400 hover:text-red-300">
                          อ่านทั้งหมด
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 && (
                        <p className="text-zinc-500 text-sm text-center py-6">ไม่มีการแจ้งเตือน</p>
                      )}
                      {notifications.map((n) => (
                        <div key={n.id} className={`px-4 py-3 border-b border-zinc-800 text-sm ${n.isRead ? 'text-zinc-500' : 'text-white bg-zinc-800'}`}>
                          <div>{n.message}</div>
                          <div className="text-xs text-zinc-600 mt-0.5">{new Date(n.createdAt).toLocaleString('th-TH')}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/profile" className="text-sm text-zinc-300 hover:text-white">
                👤 {user.username}
              </NavLink>
              <button onClick={handleLogout} className="btn-secondary btn-sm text-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-zinc-300 hover:text-white">Login</Link>
              <Link to="/register" className="btn-primary btn-sm text-sm">Register</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-zinc-400 hover:text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-800 px-4 py-3 flex flex-col gap-3 text-sm">
          <NavLink to="/" className={navClass} end onClick={() => setMenuOpen(false)}>Auctions</NavLink>
          {user && <NavLink to="/dashboard" className={navClass} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
          {user && <NavLink to="/wallet" className={navClass} onClick={() => setMenuOpen(false)}>Wallet</NavLink>}
          {user && <NavLink to="/orders" className={navClass} onClick={() => setMenuOpen(false)}>Orders</NavLink>}
          {user && <NavLink to="/tickets" className={navClass} onClick={() => setMenuOpen(false)}>Tickets</NavLink>}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navClass} onClick={() => setMenuOpen(false)}>Admin</NavLink>
          )}
          {user ? (
            <>
              <NavLink to="/profile" className={navClass} onClick={() => setMenuOpen(false)}>Profile</NavLink>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="text-left text-red-400">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-zinc-300" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="text-red-400 font-semibold" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
