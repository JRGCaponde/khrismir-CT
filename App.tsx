
import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole, Product, Order, OrderItem, CompanySettings } from './types';
import { MOCK_USERS, MOCK_PRODUCTS } from './constants';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Catalog from './components/Catalog';
import Reports from './components/Reports';
import OrdersList from './components/OrdersList';
import Inventory from './components/Inventory';
import Settings from './components/Settings';
import Navbar from './components/Navbar';
import StaffManagement from './components/StaffManagement';
import CustomerManagement from './components/CustomerManagement';

// Configurações iniciais padrão para Khrismir
const DEFAULT_SETTINGS: CompanySettings = {
  name: 'Khrismir Peixaria',
  nif: '500987654',
  address: 'Lubango, Huíla, Angola',
  phone: '+244 923 000 000',
  email: 'geral@khrismir.ao',
  taxRate: 14,
  currency: 'Kz',
  stockThreshold: 10,
  autoRemindersEnabled: true
};

export const AppContext = React.createContext<{
  user: User | null;
  setUser: (u: User | null) => void;
  users: User[];
  setUsers: (u: User[]) => void;
  products: Product[];
  setProducts: (p: Product[]) => void;
  orders: Order[];
  addOrder: (o: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  cart: OrderItem[];
  addToCart: (p: Product, qty: number) => void;
  removeFromCart: (pid: string) => void;
  clearCart: () => void;
  company: CompanySettings;
  setCompany: (c: CompanySettings) => void;
} | null>(null);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [company, setCompany] = useState<CompanySettings>(DEFAULT_SETTINGS);

  const addToCart = (product: Product, qty: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { productId: product.id, name: product.name, quantity: qty, price: product.price }];
    });
  };

  const removeFromCart = (pid: string) => setCart(prev => prev.filter(i => i.productId !== pid));
  const clearCart = () => setCart([]);
  
  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    setProducts(prev => prev.map(p => {
      const orderItem = order.items.find(i => i.productId === p.id);
      return orderItem ? { ...p, stock: p.stock - orderItem.quantity } : p;
    }));
  };

  const updateOrder = (id: string, updates: Partial<Order>) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const contextValue = useMemo(() => ({
    user, setUser, users, setUsers, products, setProducts, orders, addOrder, updateOrder, cart, addToCart, removeFromCart, clearCart, company, setCompany
  }), [user, users, products, orders, cart, company]);

  return (
    <AppContext.Provider value={contextValue}>
      <Router>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          {user && <Navbar />}
          <main className="flex-grow container mx-auto px-4 py-6">
            <Routes>
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
              <Route path="/pos" element={user && (user.role === UserRole.ADMIN || user.role === UserRole.STAFF) ? <POS /> : <Navigate to="/" />} />
              <Route path="/catalog" element={user ? <Catalog /> : <Navigate to="/login" />} />
              <Route path="/orders" element={user ? <OrdersList /> : <Navigate to="/login" />} />
              <Route path="/reports" element={user?.role === UserRole.ADMIN ? <Reports /> : <Navigate to="/" />} />
              <Route path="/inventory" element={user?.role === UserRole.ADMIN ? <Inventory /> : <Navigate to="/" />} />
              <Route path="/staff" element={user?.role === UserRole.ADMIN ? <StaffManagement /> : <Navigate to="/" />} />
              <Route path="/customers" element={user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF ? <CustomerManagement /> : <Navigate to="/" />} />
              <Route path="/settings" element={user?.role === UserRole.ADMIN ? <Settings /> : <Navigate to="/" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppContext.Provider>
  );
};

export default App;
