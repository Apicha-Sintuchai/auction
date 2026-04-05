import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-gray-800 text-center text-gray-600 text-sm py-4">
        © 2025 AuctionHub. All rights reserved.
      </footer>
    </div>
  );
}
