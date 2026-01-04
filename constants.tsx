
import { Product, User, UserRole } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Salmão do Atlântico',
    description: 'Salmão fresco do Atlântico, rico em Ômega-3.',
    price: 24.99,
    unit: 'kg',
    stock: 45,
    category: 'Peixe',
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: '2',
    name: 'Lagosta Azul',
    description: 'Lagosta viva premium das águas frias do Atlântico.',
    price: 89.00,
    unit: 'unit',
    stock: 12,
    category: 'Marisco',
    imageUrl: 'https://images.unsplash.com/photo-1559742811-822873691df0?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: '3',
    name: 'Filé de Atum',
    description: 'Atum Ahi de qualidade sashimi, perfeito para bifes ou pratos crus.',
    price: 45.50,
    unit: 'kg',
    stock: 20,
    category: 'Peixe',
    imageUrl: 'https://images.unsplash.com/photo-1534604973900-c41ab4c9e630?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: '4',
    name: 'Camarão Tigre',
    description: 'Camarões gigantes, ideais para grelhar ou preparar com alho e manteiga.',
    price: 32.00,
    unit: 'kg',
    stock: 60,
    category: 'Marisco',
    imageUrl: 'https://images.unsplash.com/photo-1559742811-822873691df0?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: '5',
    name: 'Robalo',
    description: 'Robalo mediterrâneo inteiro, carne branca e leve.',
    price: 18.75,
    unit: 'kg',
    stock: 35,
    category: 'Peixe',
    imageUrl: 'https://images.unsplash.com/photo-1516149893016-813d9a01d5d3?auto=format&fit=crop&w=400&q=80'
  }
];

export const MOCK_USERS: User[] = [
  { 
    id: 'admin1', 
    name: 'Jorge Amaral', 
    email: 'jorgeamaral2009@gmail.com', 
    password: 'podescre0', 
    role: UserRole.ADMIN 
  },
  { 
    id: 'staff1', 
    name: 'Carlos Vendas', 
    email: 'carlos@aquaflow.com', 
    password: '123', 
    role: UserRole.STAFF 
  },
  { 
    id: 'cust1', 
    name: 'Maria Silva', 
    email: 'maria@gmail.com', 
    password: '123', 
    role: UserRole.CUSTOMER, 
    phone: '+244 923 000 000', 
    address: 'Luanda, Angola', 
    nif: '500123456' 
  }
];
