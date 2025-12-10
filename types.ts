export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // In a real app, this would be hashed
  role: UserRole;
  phone?: string;
  address?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  description: string;
  category: 'T-Shirts' | 'Shirts' | 'Pants' | 'Accessories';
  sizes: string[];
  images: string[];
  stock: number;
}

export interface CartItem extends Product {
  selectedSize: string;
  quantity: number;
}

export type DiscountType = 'percent' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  value: number;
  minOrderValue: number;
  expiryDate: string;
  isActive: boolean;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  date: string;
  couponCode?: string;
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  revenue: number;
}