
import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { CompanySettings } from '../types';

const Settings: React.FC = () => {
  const context = useContext(AppContext);
  const [formData, setFormData] = useState<CompanySettings>(context?.company || {
    name: '', nif: '', address: '', phone: '', email: '', taxRate: 14, currency: 'Kz', stockThreshold: 10, autoRemindersEnabled: true
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    context?.setCompany(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Configurações do Negócio</h1>
          <p className="text-slate-500">Defina os dados oficiais da empresa para faturamento e conformidade fiscal.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-900 uppercase tracking-widest px-1">Nome da Empresa</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition font-medium text-slate-900"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-900 uppercase tracking-widest px-1">NIF (ID Fiscal)</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition font-medium text-slate-900"
                    value={formData.nif}
                    onChange={e => setFormData({...formData, nif: e.target.value})}
                    required
                  />
                </div>
              </div>

              {/* Seção Numérica: IVA, Moeda e Limite de Estoque */}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-widest">Configurações Operacionais</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase px-1">Taxa IVA (%)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition font-bold text-slate-900"
                      value={formData.taxRate}
                      onChange={e => setFormData({...formData, taxRate: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase px-1">Moeda (Símbolo)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition font-bold text-slate-900 text-center"
                      value={formData.currency}
                      onChange={e => setFormData({...formData, currency: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-blue-600 uppercase px-1">Limite Alerta Estoque</label>
                    <input 
                      type="number" 
                      min="0"
                      className="w-full px-4 py-3 bg-blue-50/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition font-bold text-slate-900"
                      value={formData.stockThreshold}
                      onChange={e => setFormData({...formData, stockThreshold: Number(e.target.value)})}
                    />
                  </div>
                </div>
              </div>

              {/* Seção de Automação de Lembretes */}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-widest">Automação de Lembretes</h3>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800">Lembretes Automáticos (+24h)</p>
                    <p className="text-xs text-slate-500">Enviar lembretes automaticamente via canal preferencial para pedidos pendentes.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, autoRemindersEnabled: !formData.autoRemindersEnabled})}
                    className={`w-14 h-8 rounded-full transition-colors relative flex items-center px-1 ${formData.autoRemindersEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${formData.autoRemindersEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-8 py-6 flex items-center justify-between">
              <p className={`text-sm font-bold transition-opacity ${saved ? 'text-emerald-500 opacity-100' : 'opacity-0'}`}>
                ✓ Configurações salvas com sucesso!
              </p>
              <button 
                type="submit"
                className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition active:scale-95"
              >
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.433-.798 1.58-.798 2.013 0l6.305 11.626c.433.798-.144 1.774-1.006 1.774H4.43c-.862 0-1.439-.976-1.006-1.774l6.305-11.626zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800">Alertas Ativos</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              O sistema monitora pedidos com mais de 24h e estoque abaixo de <b>{formData.stockThreshold}</b>. 
              {formData.autoRemindersEnabled ? ' Os lembretes automáticos estão ATIVOS.' : ' Os lembretes automáticos estão DESATIVADOS.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
