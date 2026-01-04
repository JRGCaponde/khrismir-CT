
import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { Product } from '../types';

const Inventory: React.FC = () => {
  const context = useContext(AppContext);
  const company = context?.company;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Product>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    unit: 'kg',
    stock: 0,
    category: 'Peixe',
    imageUrl: ''
  });

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setEditValues(product);
  };

  const handleSave = () => {
    if (!context || !editingId) return;
    context.setProducts(context.products.map(p => p.id === editingId ? { ...p, ...editValues } : p));
    setEditingId(null);
  };

  const handleAddProduct = () => {
    if (!context || !newProduct.name || !newProduct.price) {
      alert("Por favor, preencha o nome e o preço.");
      return;
    }
    const productToAdd: Product = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProduct.name || '',
      description: newProduct.description || '',
      price: Number(newProduct.price) || 0,
      unit: (newProduct.unit as 'kg' | 'unit') || 'kg',
      stock: Number(newProduct.stock) || 0,
      category: newProduct.category || 'Peixe',
      imageUrl: newProduct.imageUrl || 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&q=80'
    };
    context.setProducts([...context.products, productToAdd]);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Gestão de Estoque</h1>
          <p className="text-slate-500">Atualize níveis de estoque, preços e descrições</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition"
        >
          + Novo Produto
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4">Preço</th>
                <th className="px-6 py-4">Estoque</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {context?.products.map(product => (
                <tr key={product.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 flex items-center space-x-3 min-w-[200px]">
                    <img src={product.imageUrl} className="w-10 h-10 rounded-lg object-cover" alt="" />
                    {editingId === product.id ? (
                      <input className="border rounded px-2 py-1 text-sm font-bold w-full" value={editValues.name} onChange={e => setEditValues({...editValues, name: e.target.value})} />
                    ) : (
                      <span className="font-bold text-slate-800">{product.name}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 min-w-[300px]">
                    {editingId === product.id ? (
                      <textarea className="border rounded px-2 py-1 text-xs w-full h-16 resize-none" value={editValues.description} onChange={e => setEditValues({...editValues, description: e.target.value})} />
                    ) : (
                      <p className="text-slate-500 text-xs line-clamp-2 max-w-xs">{product.description}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === product.id ? (
                      <input type="number" className="border rounded px-2 py-1 text-sm w-24" value={editValues.price} onChange={e => setEditValues({...editValues, price: Number(e.target.value)})} />
                    ) : (
                      <span className="text-slate-700 font-semibold">{company?.currency} {product.price.toFixed(2)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === product.id ? (
                      <input type="number" className="border rounded px-2 py-1 text-sm w-20" value={editValues.stock} onChange={e => setEditValues({...editValues, stock: Number(e.target.value)})} />
                    ) : (
                      <span className={`text-sm font-bold ${product.stock < (company?.stockThreshold || 10) ? 'text-red-500' : 'text-slate-600'}`}>
                        {product.stock} {product.unit === 'unit' ? 'unid' : 'kg'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-500 rounded-full uppercase">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {editingId === product.id ? (
                      <div className="flex space-x-2">
                        <button onClick={handleSave} className="text-emerald-600 font-bold text-sm">Salvar</button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 font-bold text-sm">Cancelar</button>
                      </div>
                    ) : (
                      <button onClick={() => handleEdit(product)} className="text-blue-600 font-bold text-sm">Editar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-blue-600 text-white">
              <h2 className="text-xl font-bold">Adicionar Novo Produto</h2>
              <button onClick={() => setShowAddModal(false)}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8 space-y-4 text-sm">
               <div>
                  <label className="block font-bold text-slate-500 mb-1 tracking-wider uppercase text-[10px]">Nome do Produto</label>
                  <input type="text" className="w-full border rounded-xl p-3 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-500 mb-1 tracking-wider uppercase text-[10px]">Preço ({company?.currency})</label>
                    <input type="number" className="w-full border rounded-xl p-3 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1 tracking-wider uppercase text-[10px]">Unidade de Venda</label>
                    <select className="w-full border rounded-xl p-3 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={e => setNewProduct({...newProduct, unit: e.target.value as any})}>
                      <option value="kg">Quilograma (kg)</option>
                      <option value="unit">Unidade (unid)</option>
                    </select>
                  </div>
               </div>
               <div className="flex space-x-3 pt-4">
                  <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-slate-100 font-bold rounded-2xl hover:bg-slate-200 transition">Cancelar</button>
                  <button onClick={handleAddProduct} className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition">Adicionar Produto</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
