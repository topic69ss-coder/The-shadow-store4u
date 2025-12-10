import React, { useEffect, useState } from 'react';
import { useStore } from '../../contexts/StoreContext';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Product, Order, Coupon } from '../../types';
import { getProducts, getCoupons, getAllOrders, updateOrderStatus, saveProduct, deleteProduct, saveCoupon, deleteCoupon } from '../../services/db';

// --- Sub Components ---

const DashboardHome: React.FC<{orders: Order[], products: Product[]}> = ({ orders, products }) => {
  const stats = {
    revenue: orders.reduce((acc, o) => acc + o.total, 0),
    pendingOrders: orders.filter(o => o.status === 'Pending').length,
    totalProducts: products.length
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-black text-white p-6 rounded shadow-lg">
          <p className="text-gray-400 text-sm uppercase">Total Revenue</p>
          <p className="text-3xl font-bold mt-2">₹{stats.revenue.toLocaleString()}</p>
        </div>
        <div className="bg-white border p-6 rounded shadow-sm">
          <p className="text-gray-500 text-sm uppercase">Pending Orders</p>
          <p className="text-3xl font-bold mt-2 text-yellow-600">{stats.pendingOrders}</p>
        </div>
        <div className="bg-white border p-6 rounded shadow-sm">
          <p className="text-gray-500 text-sm uppercase">Total Products</p>
          <p className="text-3xl font-bold mt-2">{stats.totalProducts}</p>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Latest Orders</h3>
        <div className="bg-white border overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map(order => (
                <tr key={order.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{order.id}</td>
                  <td className="p-4">{order.customerName}</td>
                  <td className="p-4">{new Date(order.date).toLocaleDateString()}</td>
                  <td className="p-4">₹{order.total}</td>
                  <td className="p-4">
                     <span className={`px-2 py-1 rounded text-xs font-bold ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                       {order.status}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ProductsManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  useEffect(() => { load(); }, []);
  const load = () => getProducts().then(setProducts);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    
    // Auto generate ID if new
    const productToSave = {
      ...editing,
      id: editing.id || `P${Date.now()}`,
      images: editing.images || ['https://picsum.photos/500/500'], // Default placeholder
      stock: Number(editing.stock),
      price: Number(editing.price),
      oldPrice: editing.oldPrice ? Number(editing.oldPrice) : undefined,
      sizes: typeof editing.sizes === 'string' ? (editing.sizes as string).split(',').map((s:string) => s.trim()) : editing.sizes
    } as Product;

    await saveProduct(productToSave);
    setEditing(null);
    load();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to ~2MB to prevent localStorage quota issues)
      if (file.size > 2000000) {
        alert("File is too large. Please select an image under 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setEditing(prev => ({ ...prev, images: [reader.result as string] }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = async (id: string) => {
    if(window.confirm('Delete this product?')) {
      await deleteProduct(id);
      load();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Products</h2>
        <div className="flex gap-4">
          <Link to="/shop" target="_blank" className="bg-white border border-black text-black px-4 py-2 text-sm font-bold flex items-center gap-2 hover:bg-gray-50">
             <span>VIEW LIVE SHOP</span>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
             </svg>
          </Link>
          <button onClick={() => setEditing({ category: 'T-Shirts', sizes: [] })} className="bg-black text-white px-4 py-2 text-sm font-bold">ADD PRODUCT</button>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">{editing.id ? 'Edit' : 'Add'} Product</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Name" className="w-full border p-2" value={editing.name || ''} onChange={e => setEditing({...editing, name: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Price" type="number" className="w-full border p-2" value={editing.price || ''} onChange={e => setEditing({...editing, price: Number(e.target.value)})} required />
                <input placeholder="Old Price (Optional)" type="number" className="w-full border p-2" value={editing.oldPrice || ''} onChange={e => setEditing({...editing, oldPrice: Number(e.target.value)})} />
              </div>
              <textarea placeholder="Description" className="w-full border p-2" value={editing.description || ''} onChange={e => setEditing({...editing, description: e.target.value})} required />
              <select className="w-full border p-2" value={editing.category} onChange={e => setEditing({...editing, category: e.target.value as any})}>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Shirts">Shirts</option>
                <option value="Pants">Pants</option>
                <option value="Accessories">Accessories</option>
              </select>
              <input placeholder="Sizes (comma separated, e.g. S,M,L)" className="w-full border p-2" value={Array.isArray(editing.sizes) ? editing.sizes.join(',') : editing.sizes || ''} onChange={e => setEditing({...editing, sizes: e.target.value.split(',')})} required />
              <input placeholder="Stock" type="number" className="w-full border p-2" value={editing.stock || ''} onChange={e => setEditing({...editing, stock: Number(e.target.value)})} required />
              
              <div className="border p-2">
                <label className="block text-xs font-bold mb-2">Product Image</label>
                <div className="flex gap-2 items-center">
                   {editing.images?.[0] && (
                     <img src={editing.images[0]} alt="Preview" className="w-16 h-16 object-cover border" />
                   )}
                   <input type="file" accept="image/*" onChange={handleImageChange} className="text-sm" />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Upload an image from your device.</p>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button type="submit" className="flex-1 bg-green-600 text-white p-2 font-bold">SAVE</button>
                <button type="button" onClick={() => setEditing(null)} className="flex-1 bg-gray-200 p-2 font-bold">CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white border">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 uppercase">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-t">
                <td className="p-3">
                  <div className="w-10 h-10 bg-gray-100 overflow-hidden">
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                </td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">₹{p.price}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => setEditing(p)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const OrdersManager: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => { load(); }, []);
  const load = () => getAllOrders().then(setOrders);

  const handleStatusChange = async (id: string, status: string) => {
    await updateOrderStatus(id, status as any);
    load();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Manage Orders</h2>
      <div className="bg-white border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 uppercase">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Details</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-t">
                <td className="p-3">{o.id}</td>
                <td className="p-3">
                  <div className="font-bold">{o.customerName}</div>
                  <div className="text-xs text-gray-500">{o.customerPhone}</div>
                </td>
                <td className="p-3 text-xs">
                  {o.items.map((i, idx) => (
                    <div key={idx}>{i.name} ({i.selectedSize}) x{i.quantity}</div>
                  ))}
                  {o.couponCode && <div className="text-green-600 mt-1">Coupon: {o.couponCode}</div>}
                </td>
                <td className="p-3">₹{o.total}</td>
                <td className="p-3">
                  <select 
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    className="border p-1 rounded"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CouponsManager: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editing, setEditing] = useState<Partial<Coupon> | null>(null);

  useEffect(() => { load(); }, []);
  const load = () => getCoupons().then(setCoupons);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    
    const couponToSave = {
      ...editing,
      id: editing.id || `C${Date.now()}`,
      isActive: editing.isActive !== undefined ? editing.isActive : true
    } as Coupon;

    await saveCoupon(couponToSave);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if(window.confirm('Delete coupon?')) {
      await deleteCoupon(id);
      load();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Coupons</h2>
        <button onClick={() => setEditing({ discountType: 'percent', isActive: true })} className="bg-black text-white px-4 py-2 text-sm font-bold">ADD COUPON</button>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 max-w-md w-full">
            <h3 className="font-bold text-lg mb-4">{editing.id ? 'Edit' : 'Add'} Coupon</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Code" className="w-full border p-2 uppercase" value={editing.code || ''} onChange={e => setEditing({...editing, code: e.target.value.toUpperCase()})} required />
              <select className="w-full border p-2" value={editing.discountType} onChange={e => setEditing({...editing, discountType: e.target.value as any})}>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
              <input placeholder="Value" type="number" className="w-full border p-2" value={editing.value || ''} onChange={e => setEditing({...editing, value: Number(e.target.value)})} required />
              <input placeholder="Min Order Value" type="number" className="w-full border p-2" value={editing.minOrderValue || ''} onChange={e => setEditing({...editing, minOrderValue: Number(e.target.value)})} required />
              <input type="date" className="w-full border p-2" value={editing.expiryDate || ''} onChange={e => setEditing({...editing, expiryDate: e.target.value})} required />
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={editing.isActive} onChange={e => setEditing({...editing, isActive: e.target.checked})} />
                Active
              </label>
              
              <div className="flex gap-2 mt-4">
                <button type="submit" className="flex-1 bg-green-600 text-white p-2 font-bold">SAVE</button>
                <button type="button" onClick={() => setEditing(null)} className="flex-1 bg-gray-200 p-2 font-bold">CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white border">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 uppercase">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Min Order</th>
              <th className="p-3">Expiry</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map(c => (
              <tr key={c.id} className={`border-t ${!c.isActive ? 'opacity-50' : ''}`}>
                <td className="p-3 font-bold">{c.code}</td>
                <td className="p-3">{c.value}{c.discountType === 'percent' ? '%' : ' INR'}</td>
                <td className="p-3">₹{c.minOrderValue}</td>
                <td className="p-3">{c.expiryDate}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => setEditing(c)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Main Admin Layout ---

const AdminDashboard: React.FC = () => {
  const { user, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState<{orders: Order[], products: Product[]}>({ orders: [], products: [] });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    // Initial data load for overview
    Promise.all([getAllOrders(), getProducts()]).then(([orders, products]) => {
      setData({ orders, products });
    });
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = (path: string) => 
    `block px-4 py-3 rounded-md transition ${location.pathname.includes(path) ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:block flex flex-col">
        <div className="p-6 border-b">
          <h1 className="font-bold text-xl">Shadow Admin</h1>
        </div>
        <nav className="p-4 space-y-2 flex-grow">
          <Link to="/admin" className={location.pathname === '/admin' ? 'block px-4 py-3 rounded-md bg-black text-white' : 'block px-4 py-3 rounded-md text-gray-600 hover:bg-gray-100'}>Dashboard</Link>
          <Link to="/admin/products" className={navClass('/products')}>Products</Link>
          <Link to="/admin/orders" className={navClass('/orders')}>Orders</Link>
          <Link to="/admin/coupons" className={navClass('/coupons')}>Coupons</Link>
          <Link to="/" className="block px-4 py-3 rounded-md text-gray-600 hover:bg-gray-100 mt-8 border-t">Back to Store</Link>
        </nav>
        <div className="p-4 border-t">
           <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-md font-bold hover:bg-red-100 transition">
             <span>Sign Out</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Mobile Header */}
        <div className="md:hidden mb-6">
           <div className="flex justify-between items-center mb-4">
               <h1 className="font-bold text-xl">Admin Panel</h1>
               <button onClick={handleLogout} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded font-bold">LOGOUT</button>
           </div>
           <div className="flex gap-2 overflow-x-auto pb-2">
              <Link to="/admin" className="text-xs border p-2 rounded bg-white min-w-[70px] text-center whitespace-nowrap">Dash</Link>
              <Link to="/admin/products" className="text-xs border p-2 rounded bg-white min-w-[70px] text-center whitespace-nowrap">Products</Link>
              <Link to="/admin/orders" className="text-xs border p-2 rounded bg-white min-w-[70px] text-center whitespace-nowrap">Orders</Link>
              <Link to="/admin/coupons" className="text-xs border p-2 rounded bg-white min-w-[70px] text-center whitespace-nowrap">Coupons</Link>
           </div>
        </div>

        <Routes>
          <Route path="/" element={<DashboardHome orders={data.orders} products={data.products} />} />
          <Route path="/products" element={<ProductsManager />} />
          <Route path="/orders" element={<OrdersManager />} />
          <Route path="/coupons" element={<CouponsManager />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminDashboard;