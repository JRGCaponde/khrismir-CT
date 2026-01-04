
import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { UserRole } from '../types';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const context = useContext(AppContext);
  const user = context?.user;
  const products = context?.products || [];
  const orders = context?.orders || [];
  const threshold = context?.company.stockThreshold || 10;

  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.stock < threshold);
  }, [products, threshold]);

  const staleOrders = useMemo(() => {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return orders.filter(o => 
      (o.status === 'pending' || o.status === 'confirmed') && 
      new Date(o.createdAt) < twentyFourHoursAgo
    );
  }, [orders]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Hero Welcome Section */}
      <section className="relative overflow-hidden glass rounded-[2.5rem] p-10 modern-shadow border border-white/60">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-blue-400/10 rounded-full blur-[80px]"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-60 h-60 bg-emerald-400/10 rounded-full blur-[60px]"></div>
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-8">
            <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-blue-200 rotate-3 animate-float">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <p className="text-blue-600 font-black uppercase tracking-widest text-[10px] mb-1">Centro de Comando</p>
              <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Olá, {user.name}</h1>
              <p className="text-slate-500 mt-1 font-medium">Sessão ativa como <span className="text-slate-800 font-bold">{user.role}</span> na Unidade Lubango.</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
             <div className="px-5 py-3 glass rounded-2xl border border-blue-100 flex items-center space-x-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Sistema Online</span>
             </div>
             <div className="px-5 py-3 bg-slate-900 rounded-2xl flex items-center space-x-3 shadow-xl shadow-slate-200">
                <svg className="h-4 w-4 text-blue-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" /></svg>
                <span className="text-xs font-black text-white uppercase tracking-wider">Conformidade AGT</span>
             </div>
          </div>
        </div>
      </section>

      {/* Critical Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {user.role === UserRole.ADMIN && staleOrders.length > 0 && (
          <div className="bg-gradient-to-br from-red-500 to-rose-700 rounded-[2rem] p-8 text-white shadow-2xl shadow-red-200 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition">
              <svg className="h-32 w-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="relative">
              <h4 className="text-xl font-black tracking-tight mb-2 uppercase">Lembretes Críticos</h4>
              <p className="text-red-100 text-sm font-medium mb-6 leading-relaxed">
                {staleOrders.length} clientes aguardam notificações de pedidos pendentes há mais de 24 horas.
              </p>
              <Link to="/orders" className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-red-600 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-red-50 transition shadow-lg">
                <span>Notificar Agora</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </Link>
            </div>
          </div>
        )}

        {user.role === UserRole.ADMIN && lowStockProducts.length > 0 && (
          <div className="bg-gradient-to-br from-amber-400 to-orange-600 rounded-[2rem] p-8 text-white shadow-2xl shadow-orange-200 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition">
              <svg className="h-32 w-32" fill="currentColor" viewBox="0 0 24 24"><path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5z" /></svg>
            </div>
            <div className="relative">
              <h4 className="text-xl font-black tracking-tight mb-2 uppercase">Gestão de Inventário</h4>
              <p className="text-orange-50 text-sm font-medium mb-6 leading-relaxed">
                {lowStockProducts.length} itens operam abaixo do estoque de segurança. Risco de ruptura no balcão.
              </p>
              <Link to="/inventory" className="inline-flex items-center space-x-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition shadow-lg">
                <span>Repor Unidades</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Main Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { to: '/pos', label: 'Terminal PDV', desc: 'Vendas rápidas', color: 'blue', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />, role: [UserRole.ADMIN, UserRole.STAFF] },
          { to: '/catalog', label: 'Mercado Huíla', desc: 'Pré-encomendas', color: 'emerald', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />, role: [UserRole.ADMIN, UserRole.CUSTOMER] },
          { to: '/reports', label: 'Analytics', desc: 'Fluxo de Caixa', color: 'purple', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />, role: [UserRole.ADMIN] },
          { to: '/orders', label: 'Logística', desc: 'Status de Entrega', color: 'slate', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />, role: [UserRole.ADMIN, UserRole.STAFF, UserRole.CUSTOMER] }
        ].filter(i => i.role.includes(user.role)).map((item, idx) => (
          <Link key={idx} to={item.to} className="group">
            <div className="bg-white rounded-[2rem] p-8 modern-shadow border border-slate-100 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 h-full flex flex-col relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-24 h-24 bg-${item.color}-50 rounded-bl-[3rem] -mr-8 -mt-8 group-hover:bg-${item.color}-100 transition`}></div>
              <div className={`w-14 h-14 bg-${item.color}-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-${item.color}-100 group-hover:scale-110 group-hover:rotate-3 transition duration-500`}>
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">{item.icon}</svg>
              </div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">{item.label}</h3>
              <p className="text-slate-400 text-sm font-medium mt-1">{item.desc}</p>
              <div className="mt-8 flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 opacity-0 group-hover:opacity-100 transition">
                <span>Explorar Sistema</span>
                <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
