import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './contexts/StoreContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';
import AdminDashboard from './pages/admin/AdminDashboard';
import { Login, Register } from './pages/Auth';

const App: React.FC = () => {
  return (
    <Router>
      <StoreProvider>
        <Routes>
          {/* Admin Routes - No Layout */}
          <Route path="/admin/*" element={<AdminDashboard />} />

          {/* Public Routes - With Layout */}
          <Route path="*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/history" element={<OrderHistory />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<div className="container mx-auto py-20 px-4 text-center"><h1 className="text-4xl font-bold mb-4">About Us</h1><p className="max-w-2xl mx-auto text-gray-600">Shadow Store defines the essence of modern masculinity through a curated collection of monochrome essentials. We believe in the power of simplicity.</p></div>} />
                <Route path="/contact" element={<div className="container mx-auto py-20 px-4 text-center"><h1 className="text-4xl font-bold mb-4">Contact</h1><p className="text-gray-600">Email: support@shadowstore.com<br/>WhatsApp: 9529007961</p></div>} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </StoreProvider>
    </Router>
  );
};

export default App;