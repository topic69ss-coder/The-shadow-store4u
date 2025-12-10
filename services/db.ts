import { Product, User, Order, Coupon, UserRole } from '../types';
import { INITIAL_PRODUCTS, INITIAL_COUPONS, INITIAL_ADMIN, ADMIN_SECRET_CODE } from '../constants';

// Keys for LocalStorage
const KEYS = {
  PRODUCTS: 'shadow_products',
  USERS: 'shadow_users',
  ORDERS: 'shadow_orders',
  COUPONS: 'shadow_coupons',
  CURRENT_USER: 'shadow_current_user'
};

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Initialize DB if empty
const initDB = () => {
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(KEYS.COUPONS)) {
    localStorage.setItem(KEYS.COUPONS, JSON.stringify(INITIAL_COUPONS));
  }
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify([INITIAL_ADMIN]));
  }
  if (!localStorage.getItem(KEYS.ORDERS)) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
};

initDB();

// ================= PRODUCT SERVICE =================

export const getProducts = async (): Promise<Product[]> => {
  await delay(300);
  const data = localStorage.getItem(KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const getProductById = async (id: string): Promise<Product | undefined> => {
  const products = await getProducts();
  return products.find(p => p.id === id);
};

export const saveProduct = async (product: Product): Promise<void> => {
  const products = await getProducts();
  const index = products.findIndex(p => p.id === product.id);
  
  if (index >= 0) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
};

export const deleteProduct = async (id: string): Promise<void> => {
  const products = await getProducts();
  const filtered = products.filter(p => p.id !== id);
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(filtered));
};

// ================= ORDER SERVICE =================

export const createOrder = async (order: Order): Promise<Order> => {
  await delay(500);
  const orders = await getAllOrders();
  orders.unshift(order); // Add to top
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  return order;
};

export const getOrdersByUser = async (userId: string): Promise<Order[]> => {
  const orders = await getAllOrders();
  return orders.filter(o => o.userId === userId);
};

export const getAllOrders = async (): Promise<Order[]> => {
  const data = localStorage.getItem(KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
};

export const updateOrderStatus = async (orderId: string, status: Order['status']): Promise<void> => {
  const orders = await getAllOrders();
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  }
};

// ================= USER/AUTH SERVICE =================

export const loginUser = async (email: string, password: string, adminCode?: string): Promise<User> => {
  await delay(500);
  const usersStr = localStorage.getItem(KEYS.USERS);
  const users: User[] = usersStr ? JSON.parse(usersStr) : [];
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) throw new Error('Invalid credentials');

  if (user.role === 'admin' && adminCode !== ADMIN_SECRET_CODE) {
     throw new Error('Missing or incorrect Admin Secret Code');
  }

  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  return user;
};

export const registerUser = async (user: Omit<User, 'id'>, adminCode?: string): Promise<User> => {
  await delay(500);
  const usersStr = localStorage.getItem(KEYS.USERS);
  const users: User[] = usersStr ? JSON.parse(usersStr) : [];

  if (users.find(u => u.email === user.email)) {
    throw new Error('Email already exists');
  }

  // Validate Admin Secret for Admin Creation
  if (user.role === 'admin' && adminCode !== ADMIN_SECRET_CODE) {
    throw new Error('Invalid Admin Secret Code. You cannot create an admin account.');
  }

  const newUser: User = { ...user, id: `U${Date.now()}` };
  users.push(newUser);
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(newUser));
  return newUser;
};

export const logoutUser = () => {
  localStorage.removeItem(KEYS.CURRENT_USER);
};

export const getCurrentUser = (): User | null => {
  const u = localStorage.getItem(KEYS.CURRENT_USER);
  return u ? JSON.parse(u) : null;
};

// ================= COUPON SERVICE =================

export const getCoupons = async (): Promise<Coupon[]> => {
  const data = localStorage.getItem(KEYS.COUPONS);
  return data ? JSON.parse(data) : [];
};

export const validateCoupon = async (code: string, orderTotal: number): Promise<{ isValid: boolean; discount: number; coupon?: Coupon; error?: string }> => {
  const coupons = await getCoupons();
  const coupon = coupons.find(c => c.code === code && c.isActive);

  if (!coupon) return { isValid: false, discount: 0, error: 'Invalid coupon code' };
  
  if (new Date(coupon.expiryDate) < new Date()) {
    return { isValid: false, discount: 0, error: 'Coupon expired' };
  }

  if (orderTotal < coupon.minOrderValue) {
    return { isValid: false, discount: 0, error: `Minimum order of ₹${coupon.minOrderValue} required` };
  }

  let discount = 0;
  if (coupon.discountType === 'percent') {
    discount = (orderTotal * coupon.value) / 100;
  } else {
    discount = coupon.value;
  }

  return { isValid: true, discount, coupon };
};

export const saveCoupon = async (coupon: Coupon): Promise<void> => {
  const coupons = await getCoupons();
  const index = coupons.findIndex(c => c.id === coupon.id);
  if (index >= 0) {
    coupons[index] = coupon;
  } else {
    coupons.push(coupon);
  }
  localStorage.setItem(KEYS.COUPONS, JSON.stringify(coupons));
};

export const deleteCoupon = async (id: string): Promise<void> => {
  const coupons = await getCoupons();
  const filtered = coupons.filter(c => c.id !== id);
  localStorage.setItem(KEYS.COUPONS, JSON.stringify(filtered));
};