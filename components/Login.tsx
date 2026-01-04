
import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { UserRole, User } from '../types';

const Login: React.FC = () => {
  const context = useContext(AppContext);
  const [activeTab, setActiveTab] = useState<'staff' | 'customer'>('staff');
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Estados para registo de novo cliente
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regNif, setRegNif] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!context) return;

    setTimeout(() => {
      const user = context.users.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && 
        u.password === password && 
        (activeTab === 'staff' ? (u.role === UserRole.ADMIN || u.role === UserRole.STAFF) : u.role === UserRole.CUSTOMER)
      );

      if (user) {
        context.setUser(user);
      } else {
        setError('E-mail ou senha inválidos para este acesso.');
        setIsLoading(false);
      }
    }, 1200);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!context) return;

    if (context.users.some(u => u.email.toLowerCase() === regEmail.toLowerCase())) {
      setError('Este e-mail já está em uso.');
      setIsLoading(false);
      return;
    }

    const newUser: User = {
      id: `cust-${Math.random().toString(36).substr(2, 9)}`,
      name: regName,
      email: regEmail,
      password: regPassword,
      phone: regPhone,
      nif: regNif,
      role: UserRole.CUSTOMER
    };

    setTimeout(() => {
      context.setUsers([...context.users, newUser]);
      context.setUser(newUser);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -mr-60 -mt-60"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] -ml-60 -mb-60"></div>
      
      <div className="max-w-md w-full relative z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-[2.5rem] rotate-12 flex items-center justify-center mx-auto mb-6 text-white shadow-2xl shadow-blue-500/40 border border-white/20">
            <svg className="h-12 w-12 -rotate-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.596 15.12a2 2 0 00-1.022.547l2.387.477a6 6 0 003.86-.517l.318-.158a6 6 0 013.86-.517l2.387.477z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">Khrismir</h1>
          <p className="text-slate-400 font-bold tracking-[0.3em] text-[10px] uppercase">Oceanic Infrastructure</p>
        </div>

        <div className="glass-dark rounded-[3rem] modern-shadow overflow-hidden border border-white/10">
          {!isRegistering && (
            <div className="flex bg-white/5 border-b border-white/5 p-2">
              <button 
                onClick={() => { setActiveTab('staff'); setError(''); }}
                className={`flex-1 py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === 'staff' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-white'
                }`}
              >
                Staff Access
              </button>
              <button 
                onClick={() => { setActiveTab('customer'); setError(''); }}
                className={`flex-1 py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === 'customer' 
                  ? 'bg-emerald-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-white'
                }`}
              >
                Client Port
              </button>
            </div>
          )}

          <div className="p-10">
            {error && (
              <div className="mb-8 bg-red-500/10 text-red-400 px-5 py-3 rounded-2xl text-xs font-bold border border-red-500/20 text-center uppercase tracking-tighter">
                {error}
              </div>
            )}

            {!isRegistering ? (
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-5">
                  <div className="group">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Quantum Address (Email)</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        required
                        className="w-full pl-6 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-bold text-white placeholder-slate-600"
                        placeholder="user@khrismir.io"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Secure Key (Password)</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        required
                        className="w-full pl-6 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-bold text-white placeholder-slate-600"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-white shadow-2xl transition-all active:scale-95 flex items-center justify-center space-x-3 ${
                    activeTab === 'staff' 
                    ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' 
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20'
                  }`}
                >
                  {isLoading ? (
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : (
                    <span>Estabelecer Conexão</span>
                  )}
                </button>

                {activeTab === 'customer' && (
                  <div className="text-center">
                    <button 
                      type="button"
                      onClick={() => setIsRegistering(true)}
                      className="text-emerald-400 font-black text-[10px] uppercase tracking-widest hover:text-emerald-300 transition"
                    >
                      Solicitar Novo Acesso (Registo)
                    </button>
                  </div>
                )}
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-5 animate-in slide-in-from-right-10 duration-500">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Nova Conta</h2>
                  <button type="button" onClick={() => setIsRegistering(false)} className="text-[10px] text-slate-500 font-black uppercase tracking-widest hover:text-white">Voltar</button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                   <input 
                      type="text" required placeholder="NOME COMPLETO"
                      className="w-full px-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition uppercase"
                      value={regName} onChange={(e) => setRegName(e.target.value)}
                    />
                    <input 
                      type="email" required placeholder="EMAIL@EXEMPLO.COM"
                      className="w-full px-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition uppercase"
                      value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input 
                        type="password" required placeholder="SENHA"
                        className="w-full px-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition"
                        value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
                      />
                      <input 
                        type="text" required placeholder="+244 TELEFONE"
                        className="w-full px-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition"
                        value={regPhone} onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl transition-all"
                >
                  Confirmar Cadastro
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="mt-10 text-center text-slate-600 text-[9px] font-black uppercase tracking-[0.5em]">Huíla Quantum Systems • Lubango 2024</p>
      </div>
    </div>
  );
};

export default Login;
