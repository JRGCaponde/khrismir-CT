
export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  address?: string;
  nif?: string;
}

export interface CompanySettings {
  name: string;
  nif: string;
  address: string;
  phone: string;
  email: string;
  taxRate: number; // Porcentagem do IVA
  currency: string;
  stockThreshold: number; // Limite para alerta de estoque baixo
  autoRemindersEnabled: boolean; // Toggle para lembretes automáticos simulados
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: 'kg' | 'unit';
  stock: number;
  category: string;
  imageUrl: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  type: 'pos' | 'preorder';
  createdAt: string;
  lastReminderSentAt?: string; // Data do último lembrete enviado
  deliveryLocation?: {
    lat: number;
    lng: number;
    address?: string;
  };
  invoiceNumber?: string;
}

export interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  topProducts: { name: string; revenue: number; volume: number }[];
  topCustomer: { name: string; spend: number };
}
