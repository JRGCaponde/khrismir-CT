
import React, { useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../App';
import { UserRole } from '../types';

const OrdersList: React.FC = () => {
  const context = useContext(AppContext);
  const user = context?.user;
  const company = context?.company;

  const maskInfo = (info: string) => {
    if (user?.role === UserRole.ADMIN) return info;
    if (user?.role === UserRole.CUSTOMER) return info;
    return info.slice(0, 4) + ' **** ****';
  };

  const filteredOrders = context?.orders.filter(o => {
    if (user?.role === UserRole.CUSTOMER) return o.customerId === user.id;
    return true;
  }) || [];

  const staleOrders = useMemo(() => {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return filteredOrders.filter(o => 
      (o.status === 'pending' || o.status === 'confirmed') && 
      new Date(o.createdAt) < twentyFourHoursAgo
    );
  }, [filteredOrders]);

  const staleOrdersCount = staleOrders.length;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'delivered': return 'Entregue';
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmado';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const isOrderStale = (createdAt: string, status: string) => {
    if (status === 'delivered' || status === 'cancelled') return false;
    const orderDate = new Date(createdAt);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return orderDate < twentyFourHoursAgo;
  };

  const handleSendNotification = (orderId: string, channel: 'whatsapp' | 'email') => {
    const order = context?.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const stale = isOrderStale(order.createdAt, order.status);
    const messagePrefix = stale ? "[LEMBRETE DE ATRASO] " : "";
    const message = `${messagePrefix}Olá ${order.customerName}, o seu pedido ${orderId} na ${company?.name} (Lubango) ainda aguarda por si. Por favor, confirme a sua retirada. Total: ${company?.currency} ${order.total.toFixed(2)}.`;
    
    if (channel === 'whatsapp') {
      console.log(`WhatsApp API Call: To ${order.customerName} - ${message}`);
    } else {
      console.log(`Email API Call: To ${order.customerName} - ${message}`);
    }

    context?.updateOrder(orderId, { lastReminderSentAt: new Date().toISOString() });
    
    alert(`Lembrete enviado via ${channel.toUpperCase()} para ${order.customerName}.`);
  };

  const handleBulkReminders = () => {
    if (staleOrdersCount === 0) return;
    if (window.confirm(`Deseja enviar lembretes automáticos para todos os ${staleOrdersCount} clientes com pedidos pendentes há mais de 24 horas?`)) {
      staleOrders.forEach(order => {
        const canSend = !order.lastReminderSentAt || 
                        (Date.now() - new Date(order.lastReminderSentAt).getTime()) > (12 * 60 * 60 * 1000);
        
        if (canSend) {
          context?.updateOrder(order.id, { lastReminderSentAt: new Date().toISOString() });
        }
      });
      alert(`Sistema Khrismir: Notificações de lembrete processadas para ${staleOrdersCount} pedidos.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Pedidos & Reservas</h1>
          <p className="text-slate-500">Gestão de vendas e acompanhamento de levantamentos.</p>
        </div>
        
        {(user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF) && staleOrdersCount > 0 && (
          <button 
            onClick={handleBulkReminders}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 transition animate-bounce"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            Lembrar {staleOrdersCount} Atrasados
          </button>
        )}
      </div>

      {staleOrdersCount > 0 && (user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF) && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-700 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span>Existem pedidos pendentes há mais de 24 horas. O sistema de automação está configurado para destacar estes casos para ação imediata.</span>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">ID / Fatura</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Último Lembrete</th>
                <th className="px-6 py-4">Data Criação</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">Nenhum pedido encontrado.</td>
                </tr>
              ) : (
                filteredOrders.map(order => {
                  const stale = isOrderStale(order.createdAt, order.status);
                  return (
                    <tr key={order.id} className={`hover:bg-slate-50/50 transition ${stale ? 'bg-red-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {stale && (
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" title="Atrasado +24h"></div>
                          )}
                          <div className="text-sm font-bold text-slate-800">{order.id}</div>
                        </div>
                        <div className="text-[10px] text-blue-600 font-mono tracking-tighter uppercase">{order.invoiceNumber || 'Aguardando Emissão'}</div>
                      </td>
                      <td className="px-6 py-4">
                        {user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF ? (
                          <Link 
                            to={`/customers?id=${order.customerId}`}
                            className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline transition decoration-2 underline-offset-4"
                          >
                            {order.customerName}
                          </Link>
                        ) : (
                          <div className="text-sm font-semibold text-slate-700">{order.customerName}</div>
                        )}
                        <div className="text-[10px] text-slate-400">{maskInfo(order.customerId)}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-800">
                        {company?.currency} {order.total.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {order.lastReminderSentAt ? (
                          <div className="flex flex-col">
                            <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-tighter">Enviado</span>
                            <span className="text-[10px] text-slate-400">{new Date(order.lastReminderSentAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-300 font-medium italic">Nenhum lembrete</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[10px] font-medium text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</div>
                        <div className={`text-[10px] font-bold ${stale ? 'text-red-500' : 'text-slate-400'}`}>
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {stale && " (HÁ MAIS DE 24H)"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {(user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF) && (
                            <>
                              <button 
                                onClick={() => handleSendNotification(order.id, 'whatsapp')}
                                className={`p-2 rounded-lg transition ${stale ? 'text-red-500 hover:bg-red-50' : 'text-emerald-500 hover:bg-emerald-50'}`}
                                title={stale ? "Enviar Lembrete de Atraso (WhatsApp)" : "Enviar Notificação (WhatsApp)"}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                              </button>
                            </>
                          )}
                          <button className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition">
                            Detalhes
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrdersList;
