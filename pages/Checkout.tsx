import React, { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { useNavigate } from 'react-router-dom';
import { createOrder, validateCoupon } from '../services/db';
import { WHATSAPP_NUMBER } from '../constants';

const Checkout: React.FC = () => {
  const { cart, cartTotal, user, clearCart } = useStore();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });

  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{type: 'error' | 'success', text: string} | null>(null);
  const [loading, setLoading] = useState(false);

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const finalTotal = cartTotal - discount;

  const handleCouponApply = async () => {
    setCouponMessage(null);
    if (!couponCode) return;
    
    const result = await validateCoupon(couponCode, cartTotal);
    if (result.isValid) {
      setDiscount(result.discount);
      setCouponMessage({ type: 'success', text: `Coupon applied! You saved ₹${result.discount}` });
    } else {
      setDiscount(0);
      setCouponMessage({ type: 'error', text: result.error || 'Invalid coupon' });
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to place an order');
      navigate('/login?redirect=checkout');
      return;
    }

    setLoading(true);

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    
    // Create Order Record
    await createOrder({
      id: orderId,
      userId: user.id,
      customerName: formData.name,
      customerPhone: formData.phone,
      customerAddress: formData.address,
      items: cart,
      subtotal: cartTotal,
      discount: discount,
      total: finalTotal,
      status: 'Pending',
      date: new Date().toISOString(),
      couponCode: discount > 0 ? couponCode : undefined
    });

    // Construct WhatsApp Message
    const itemsList = cart.map(i => 
      `- ${i.name} (Size: ${i.selectedSize}) x${i.quantity} = ₹${i.price * i.quantity}`
    ).join('%0a');

    const message = `*NEW ORDER: ${orderId}*%0a%0a` +
                    `*Customer Details:*%0a` +
                    `Name: ${formData.name}%0a` +
                    `Phone: ${formData.phone}%0a` +
                    `Address: ${formData.address}%0a%0a` +
                    `*Order Items:*%0a` +
                    `${itemsList}%0a%0a` +
                    `Subtotal: ₹${cartTotal}%0a` +
                    `Discount: ₹${discount}%0a` +
                    `*TOTAL PAYABLE: ₹${finalTotal}*`;

    // Clear Cart
    clearCart();

    // Redirect to WhatsApp
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
    
    // Redirect to History
    navigate('/history');
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Shipping Form */}
        <div>
          <h2 className="text-xl font-bold mb-6">Shipping Details</h2>
          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Full Name</label>
              <input 
                required 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full border p-3 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
              <input 
                required 
                type="tel" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full border p-3 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Address</label>
              <textarea 
                required 
                rows={4}
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
                className="w-full border p-3 text-sm focus:outline-none focus:border-black"
              ></textarea>
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 p-6 h-fit">
          <h3 className="font-bold text-lg mb-4">Your Order</h3>
          <div className="space-y-2 mb-6 max-h-60 overflow-y-auto">
             {cart.map(item => (
               <div key={`${item.id}-${item.selectedSize}`} className="flex justify-between text-sm">
                 <span>{item.name} <span className="text-gray-500">x{item.quantity}</span></span>
                 <span>₹{item.price * item.quantity}</span>
               </div>
             ))}
          </div>

          <div className="border-t border-b py-4 mb-4">
             <div className="flex gap-2 mb-2">
               <input 
                 type="text" 
                 placeholder="Coupon Code" 
                 value={couponCode}
                 onChange={e => setCouponCode(e.target.value.toUpperCase())}
                 className="flex-grow border p-2 text-sm uppercase"
               />
               <button onClick={handleCouponApply} type="button" className="bg-gray-800 text-white px-4 text-xs font-bold">APPLY</button>
             </div>
             {couponMessage && (
               <p className={`text-xs ${couponMessage.type === 'error' ? 'text-red-500' : 'text-green-600'}`}>
                 {couponMessage.text}
               </p>
             )}
          </div>

          <div className="space-y-2 text-sm mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{cartTotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>- ₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span>₹{finalTotal}</span>
            </div>
          </div>

          <button 
            type="submit" 
            form="checkout-form"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 font-bold tracking-wide flex items-center justify-center gap-2 transition"
          >
             {loading ? 'PROCESSING...' : (
               <>
                 <span>PLACE ORDER ON WHATSAPP</span>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                 </svg>
               </>
             )}
          </button>
          <p className="text-xs text-center text-gray-500 mt-4">
            Order ID will be generated automatically.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;