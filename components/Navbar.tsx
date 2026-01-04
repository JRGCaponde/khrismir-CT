
import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from '../App';
import { UserRole } from '../types';

const Navbar: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    context?.setUser(null);
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.CUSTOMER] },
    { path: '/pos', label: 'Terminal PDV', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>, roles: [UserRole.ADMIN, UserRole.STAFF] },
    { path: '/catalog', label: 'Catálogo', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>, roles: [UserRole.ADMIN, UserRole.CUSTOMER] },
    { path: '/orders', label: 'Pedidos', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.CUSTOMER] },
    { path: '/customers', label: 'Clientes', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>, roles: [UserRole.ADMIN, UserRole.STAFF] },
    { path: '/reports', label: 'Relatórios', icon: (active: boolean) => <svg className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>, roles: [UserRole.ADMIN] },
  ];

  const filteredNav = navItems.filter(item => context?.user && item.roles.includes(context.user.role));

  return (
    <nav className="sticky top-0 z-[60] px-4 py-3">
      <div className="container mx-auto">
        <div className="glass rounded-[1.25rem] modern-shadow border border-white/40 h-16 px-6 flex justify-between items-center overflow-hidden">
          <div className="flex items-center space-x-10">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200 group-hover:scale-105 transition">
                K
              </div>
              <div className="hidden lg:block">
                <span className="text-sm font-black text-slate-800 uppercase tracking-tighter block leading-none">Khrismir</span>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block mt-0.5">Oceanic POS</span>
              </div>
            </Link>
            
            <div className="hidden xl:flex items-center space-x-1">
              {filteredNav.map(item => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      active 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                        : 'text-slate-600 hover:bg-white/60 hover:text-blue-600'
                    }`}
                  >
                    {item.icon(active)}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-[11px] font-black text-slate-800 leading-none">{context?.user?.name}</p>
                <p className="text-[9px] text-blue-500 uppercase font-bold tracking-tighter mt-0.5">
                  {context?.user?.role}
                </p>
              </div>
              <div className="w-8 h-8 bg-white rounded-full border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">
                {context?.user?.name.charAt(0)}
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Sair"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
