
import React, { useContext, useState, useMemo } from 'react';
import { AppContext } from '../App';
import { Product, Order, UserRole } from '../types';

const POS: React.FC = () => {
  const context = useContext(AppContext);
  const company = context?.company;
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('presencial');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const categories = useMemo(() => {
    const cats = context?.products.map(p => p.category) || [];
    return ['Todos', ...Array.from(new Set(cats))];
  }, [context?.products]);

  const customers = useMemo(() => {
    return context?.users.filter(u => u.role === UserRole.CUSTOMER) || [];
  }, [context?.users]);

  const filteredProducts = useMemo(() => {
    return context?.products.filter(p => {
      const matchesSearch = 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    }) || [];
  }, [context?.products, search, selectedCategory]);

  const cartTotal = context?.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0;
  const taxRate = company?.taxRate || 14;
  const taxAmount = cartTotal * (taxRate / 100);

  const handleAddToCart = (product: Product) => {
    context?.addToCart(product, product.unit === 'kg' ? 0.5 : 1);
    setAnimatingId(product.id);
    setTimeout(() => setAnimatingId(null), 400);
  };

  const handleCompleteSale = () => {
    if (!context || context.cart.length === 0) return;
    
    setCheckoutLoading(true);
    const invoiceNum = `FT AQ-${Math.floor(Math.random() * 90000) + 10000}`;
    const selectedCustomer = context.users.find(u => u.id === selectedCustomerId) || { name: 'Consumidor Final', nif: '999999999' };
    
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerId: selectedCustomerId,
      customerName: selectedCustomer.name,
      items: [...context.cart],
      total: cartTotal + taxAmount,
      status: 'delivered',
      type: 'pos',
      createdAt: new Date().toISOString(),
      invoiceNumber: invoiceNum
    };

    setTimeout(() => {
      context.addOrder(newOrder);
      setLastOrder(newOrder);
      context.clearCart();
      setCheckoutLoading(false);
      setShowReceipt(true);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
      <div className="lg:col-span-2 flex flex-col space-y-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input 
              type="text" 
              placeholder="Pesquisar por nome ou categoria..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Filtros:</span>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                  selectedCategory === cat
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <button
                key={product.id}
                onClick={() => handleAddToCart(product)}
                disabled={product.stock <= 0}
                className={`p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-md transition text-left relative group ${product.stock <= 0 ? 'opacity-50 grayscale' : ''} ${animatingId === product.id ? 'animate-add-feedback ring-2 ring-emerald-400 ring-offset-2' : ''}`}
              >
                <div className="aspect-square w-full rounded-lg overflow-hidden mb-3 bg-slate-100 relative">
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                  {animatingId === product.id && (
                    <div className="absolute inset-0 bg-emerald-500/30 flex items-center justify-center added-overlay">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
                <h3 className="font-bold text-slate-800 leading-tight truncate">{product.name}</h3>
                <p className="text-sm text-slate-500 mb-2">{product.category}</p>
                <div className="flex justify-between items-center">
                  <span className="text-blue-600 font-bold">{company?.currency} {product.price.toFixed(2)}</span>
                  <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded uppercase font-semibold text-slate-600">
                    {product.unit === 'unit' ? 'unid' : 'kg'}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400">
              <p>Nenhum produto encontrado.</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Venda Atual</h2>
            <button onClick={() => context?.clearCart()} className="text-xs text-red-500 hover:underline font-bold">Limpar</button>
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vincular Cliente (Opcional)</label>
            <select 
              className="w-full text-xs p-2 border rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
            >
              <option value="presencial">Consumidor Final</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} {c.nif ? `(${c.nif})` : ''}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {context?.cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
              <p className="text-sm">Carrinho vazio</p>
            </div>
          ) : (
            context?.cart.map(item => (
              <div key={item.productId} className="flex justify-between items-start animate-in slide-in-from-right-2">
                <div className="flex-grow">
                  <h4 className="font-semibold text-slate-800 text-sm">{item.name}</h4>
                  <p className="text-xs text-slate-500">{item.quantity} × {item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-slate-700 text-sm">{company?.currency} {(item.price * item.quantity).toFixed(2)}</span>
                  <button onClick={() => context.removeFromCart(item.productId)} className="text-slate-300 hover:text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
          <div className="flex justify-between text-slate-600 text-sm">
            <span>Subtotal</span>
            <span>{company?.currency} {cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 text-sm">
            <span>IVA ({taxRate}%)</span>
            <span>{company?.currency} {taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-slate-800 border-t border-slate-200 pt-4">
            <span>Total</span>
            <span>{company?.currency} {(cartTotal + taxAmount).toFixed(2)}</span>
          </div>

          <button
            disabled={context?.cart.length === 0 || checkoutLoading}
            onClick={handleCompleteSale}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition disabled:bg-slate-300 flex items-center justify-center space-x-2"
          >
            {checkoutLoading ? (
               <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Finalizando...</span>
               </>
            ) : 'Finalizar Venda & Gerar Talão'}
          </button>
          
          <div className="text-[10px] text-center text-slate-400 mt-2 uppercase tracking-widest font-bold">
            PDV {company?.name} • AGT CERT
          </div>
        </div>
      </div>

      {/* Modal de Talão/Recibo */}
      {showReceipt && lastOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm print:p-0 print:bg-white">
          <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] print:max-w-none print:shadow-none print:rounded-none">
            {/* Header do Modal (Não sai na impressão) */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-800 text-white shrink-0 print:hidden">
              <h3 className="font-bold">Talão de Venda</h3>
              <button onClick={() => setShowReceipt(false)} className="p-1 hover:bg-slate-700 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Conteúdo do Talão */}
            <div id="printable-receipt" className="flex-grow overflow-y-auto p-8 font-mono text-sm text-slate-800 print:overflow-visible print:p-0">
              <div className="text-center space-y-1 mb-6">
                <h2 className="text-lg font-bold uppercase">{company?.name}</h2>
                <p className="text-xs">{company?.address}</p>
                <p className="text-xs">NIF: {company?.nif}</p>
                <p className="text-xs">Tel: {company?.phone}</p>
              </div>

              <div className="border-y border-dashed border-slate-300 py-3 mb-6 text-[10px] space-y-1">
                <div className="flex justify-between">
                  <span>FATURA:</span>
                  <span className="font-bold">{lastOrder.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>DATA:</span>
                  <span>{new Date(lastOrder.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CLIENTE:</span>
                  <span>{lastOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>NIF CLIENTE:</span>
                  <span>{context?.users.find(u => u.id === lastOrder.customerId)?.nif || '999999999'}</span>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between border-b border-slate-100 pb-1 text-[10px] font-bold">
                  <span>ARTIGO</span>
                  <span>TOTAL</span>
                </div>
                {lastOrder.items.map((item, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="uppercase">{item.name}</span>
                      <span>{company?.currency} {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 italic">
                      {item.quantity} x {item.price.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-slate-300 pt-3 space-y-1.5 mb-8">
                <div className="flex justify-between text-xs">
                  <span>SUBTOTAL:</span>
                  <span>{company?.currency} { (lastOrder.total / (1 + taxRate/100)).toFixed(2) }</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>IVA ({taxRate}%):</span>
                  <span>{company?.currency} { (lastOrder.total - (lastOrder.total / (1 + taxRate/100))).toFixed(2) }</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-double border-slate-800 pt-2">
                  <span>TOTAL:</span>
                  <span>{company?.currency} {lastOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center text-[10px] space-y-2 mt-10">
                <p className="font-bold">OBRIGADO PELA PREFERÊNCIA!</p>
                <div className="pt-4 border-t border-slate-100 space-y-1">
                  <p>Processado por programa certificado n.º 000/AGT/2024</p>
                  <p className="italic">Software Khrismir v1.0.0</p>
                  <p className="font-mono mt-4 opacity-50"># {lastOrder.id}</p>
                </div>
              </div>
            </div>

            {/* Footer do Modal (Não sai na impressão) */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3 print:hidden">
              <button 
                onClick={() => setShowReceipt(false)}
                className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-100 transition"
              >
                Fechar
              </button>
              <button 
                onClick={handlePrint}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Imprimir Talão
              </button>
            </div>
          </div>
          
          {/* Estilo específico para impressão */}
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * {
                visibility: hidden;
              }
              #printable-receipt, #printable-receipt * {
                visibility: visible;
              }
              #printable-receipt {
                position: absolute;
                left: 0;
                top: 0;
                width: 80mm; /* Largura padrão de impressora térmica */
                padding: 5mm;
              }
            }
          `}} />
        </div>
      )}
    </div>
  );
};

export default POS;
