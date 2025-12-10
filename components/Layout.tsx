import React, { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Link, useLocation } from 'react-router-dom';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const isActive = (path: string) => location.pathname === path ? 'text-brand-black font-semibold' : 'text-gray-500 hover:text-brand-black';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center bg-brand-black text-white font-bold text-2xl rounded-sm">
              S
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gray-400 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-brand-black leading-none group-hover:text-gray-700 transition">SHADOW STORE</span>
              <span className="text-[10px] tracking-widest text-gray-500 uppercase">Daily Wear & Trends</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm uppercase tracking-wide">
            <Link to="/" className={isActive('/')}>Home</Link>
            <Link to="/shop" className={isActive('/shop')}>Shop</Link>
            <Link to="/about" className={isActive('/about')}>About</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-red-600 font-semibold hover:text-red-700">Admin Dashboard</Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-6">
            {/* User Account */}
            {user ? (
              <div className="hidden md:flex items-center gap-4">
                <span className="text-sm text-gray-600">Hi, {user.name.split(' ')[0]}</span>
                <button onClick={logout} className="text-xs text-gray-400 hover:text-black uppercase">Logout</button>
                <Link to="/history" className="text-xs text-brand-black border-b border-brand-black uppercase pb-0.5">My Orders</Link>
              </div>
            ) : (
              <Link to="/login" className="hidden md:block text-sm font-medium hover:text-gray-600">LOGIN</Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative p-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-black text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white">
            <div className="flex flex-col p-4 gap-4 text-sm font-medium">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link to="/shop" onClick={() => setMobileMenuOpen(false)}>Shop</Link>
              <Link to="/history" onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-red-600">Admin Dashboard</Link>
              )}
              {user ? (
                <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-left text-gray-500">Logout</button>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Login / Register</Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-brand-black text-white py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h3 className="font-bold text-lg mb-4">SHADOW STORE</h3>
            <p className="text-gray-400">Defining modern masculinity through minimalistic fashion.</p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Links</h4>
            <div className="flex flex-col gap-2 text-gray-400">
              <Link to="/shop" className="hover:text-white">Shop Collection</Link>
              <Link to="/about" className="hover:text-white">About Us</Link>
              <Link to="/contact" className="hover:text-white">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <p className="text-gray-400">support@shadowstore.com</p>
            <p className="text-gray-400">+91 9529007961</p>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Shadow Store. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Layout;