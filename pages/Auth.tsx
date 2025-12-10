import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useStore } from '../contexts/StoreContext';
import { loginUser, registerUser } from '../services/db';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { setUser } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = new URLSearchParams(location.search).get('redirect') || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Determine if trying to login as admin loosely by checking if code field has value
      // But actually, the backend service checks the role inside the user object.
      // Since loginUser takes email/pass/code, we pass code if present.
      const user = await loginUser(email, password, adminCode);
      setUser(user);
      navigate(user.role === 'admin' ? '/admin' : redirectPath);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 shadow-sm">
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">Sign In</h2>
        {error && <div className="bg-red-50 text-red-500 p-3 text-sm text-center">{error}</div>}
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-black focus:border-black focus:z-10 sm:text-sm" />
            </div>
            <div>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-black focus:border-black focus:z-10 sm:text-sm" />
            </div>
          </div>

          <div className="pt-2">
             <div className="flex items-center gap-2 mb-4">
                <input 
                  type="checkbox" 
                  id="adminLogin" 
                  checked={isAdminLogin} 
                  onChange={(e) => setIsAdminLogin(e.target.checked)} 
                  className="rounded border-gray-300 text-black focus:ring-black"
                />
                <label htmlFor="adminLogin" className="text-sm text-gray-600 select-none cursor-pointer">Login as Admin</label>
             </div>

             {isAdminLogin && (
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Admin Secret Code</label>
                  <input 
                    type="password" 
                    value={adminCode} 
                    onChange={e => setAdminCode(e.target.value)} 
                    placeholder="Enter Secret Code" 
                    className="w-full border p-3 text-sm border-gray-300 focus:border-black focus:outline-none bg-gray-50" 
                  />
                </div>
             )}
          </div>

          <button type="submit" disabled={loading} className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="text-center text-sm">
          <span className="text-gray-500">Don't have an account? </span>
          <Link to="/register" className="font-medium text-black hover:underline">Register</Link>
        </div>
      </div>
    </div>
  );
};

export const Register: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [adminCode, setAdminCode] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { setUser } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await registerUser({
        ...formData,
        role: isAdmin ? 'admin' : 'user'
      }, adminCode);
      
      setUser(user);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 shadow-sm">
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">Create Account</h2>
        {error && <div className="bg-red-50 text-red-500 p-3 text-sm text-center">{error}</div>}
        
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <input type="text" required placeholder="Full Name" className="w-full border p-3 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input type="email" required placeholder="Email" className="w-full border p-3 text-sm" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          <input type="tel" required placeholder="Phone" className="w-full border p-3 text-sm" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          <input type="password" required placeholder="Password" className="w-full border p-3 text-sm" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
          <textarea required placeholder="Address" className="w-full border p-3 text-sm" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />

          <div className="flex items-center gap-2 pt-2">
             <input type="checkbox" id="adminCheck" checked={isAdmin} onChange={e => setIsAdmin(e.target.checked)} />
             <label htmlFor="adminCheck" className="text-sm text-gray-600">Register as Admin</label>
          </div>

          {isAdmin && (
            <input type="password" required placeholder="Enter Secret Code (SHD114)" className="w-full border p-3 text-sm border-red-200 bg-red-50" value={adminCode} onChange={e => setAdminCode(e.target.value)} />
          )}

          <button type="submit" disabled={loading} className="w-full bg-black text-white py-3 font-bold hover:bg-gray-800">
            {loading ? 'Creating...' : 'REGISTER'}
          </button>
        </form>
        <div className="text-center text-sm">
          <Link to="/login" className="font-medium text-black hover:underline">Already have an account? Sign In</Link>
        </div>
      </div>
    </div>
  );
};