import { Product, Coupon, User } from './types';

// ==========================================
// CONFIGURATION
// ==========================================

// CHANGE THIS: WhatsApp Number for Order Processing (Format: CountryCode + Number, e.g., 919529007961)
export const WHATSAPP_NUMBER = '919529007961'; 

// CHANGE THIS: Secret Code for Admin Creation/Login
export const ADMIN_SECRET_CODE = 'SHD114';

// ==========================================
// SEED DATA
// ==========================================

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'P001',
    name: 'Classic Monochrome Tee',
    price: 899,
    oldPrice: 1299,
    description: 'A staple for every wardrobe. Premium cotton blend with a tailored fit. Breathable fabric perfect for daily wear.',
    category: 'T-Shirts',
    sizes: ['S', 'M', 'L', 'XL'],
    images: ['https://picsum.photos/id/1005/500/500'],
    stock: 50
  },
  {
    id: 'P002',
    name: 'Urban Oxford Shirt',
    price: 1499,
    oldPrice: 1999,
    description: 'Crisp white oxford shirt ideal for casual fridays or date nights. Features a button-down collar.',
    category: 'Shirts',
    sizes: ['M', 'L', 'XL', 'XXL'],
    images: ['https://picsum.photos/id/1/500/500'],
    stock: 30
  },
  {
    id: 'P003',
    name: 'Shadow Slim Chinos',
    price: 1899,
    oldPrice: 2499,
    description: 'Versatile grey chinos that pair with everything. Stretch fabric for maximum comfort.',
    category: 'Pants',
    sizes: ['30', '32', '34', '36'],
    images: ['https://picsum.photos/id/1001/500/500'],
    stock: 25
  },
  {
    id: 'P004',
    name: 'Midnight Black Henley',
    price: 999,
    oldPrice: 1499,
    description: 'Textured henley shirt in deep black. Adds a rugged edge to a clean look.',
    category: 'T-Shirts',
    sizes: ['S', 'M', 'L'],
    images: ['https://picsum.photos/id/1004/500/500'],
    stock: 40
  },
  {
    id: 'P005',
    name: 'Slate Denim Jeans',
    price: 2199,
    oldPrice: 2999,
    description: 'High-quality denim with a slate grey wash. Durable and stylish.',
    category: 'Pants',
    sizes: ['30', '32', '34', '36', '38'],
    images: ['https://picsum.photos/id/1003/500/500'],
    stock: 20
  },
  {
    id: 'P006',
    name: 'Executive Striped Shirt',
    price: 1699,
    oldPrice: 2199,
    description: 'Subtle vertical stripes for a slimming effect. Wrinkle-resistant fabric.',
    category: 'Shirts',
    sizes: ['M', 'L', 'XL'],
    images: ['https://picsum.photos/id/1014/500/500'],
    stock: 35
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'C001',
    code: 'WELCOME10',
    discountType: 'percent',
    value: 10,
    minOrderValue: 500,
    expiryDate: '2025-12-31',
    isActive: true
  },
  {
    id: 'C002',
    code: 'FLAT500',
    discountType: 'fixed',
    value: 500,
    minOrderValue: 3000,
    expiryDate: '2025-12-31',
    isActive: true
  }
];

export const INITIAL_ADMIN: User = {
  id: 'ADMIN001',
  name: 'Shadow Admin',
  email: 'admin@shadowstore.com',
  password: 'admin', // Simple password for demo
  role: 'admin',
  phone: '0000000000',
  address: 'HQ'
};