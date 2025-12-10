import React, { useEffect, useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { getOrdersByUser } from '../services/db';
import { Order } from '../types';
import { useNavigate } from 'react-router-dom';

const OrderHistory: React.FC = () => {
  const { user } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    getOrdersByUser(user.id).then(setOrders);
  }, [user, navigate]);

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-gray-500">No orders found.</p>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="border border-gray-200 p-6 rounded-sm hover:shadow-sm transition">
              <div className="flex flex-col md:flex-row justify-between mb-4 pb-4 border-b border-gray-100">
                <div>
                  <span className="block font-bold text-lg">#{order.id}</span>
                  <span className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()}</span>
                </div>
                <div className="mt-2 md:mt-0 text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase
                    ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'}`}>
                    {order.status}
                  </span>
                  <p className="font-bold mt-1">Total: ₹{order.total}</p>
                </div>
              </div>

              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.name} (Size: {item.selectedSize}) x{item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;