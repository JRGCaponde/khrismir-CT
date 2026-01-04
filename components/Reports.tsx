
import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const Reports: React.FC = () => {
  const context = useContext(AppContext);
  const company = context?.company;

  const stats = useMemo(() => {
    const orders = context?.orders || [];
    const totalRevenue = orders.reduce((acc, curr) => acc + curr.total, 0);
    const totalOrders = orders.length;

    const productStats: Record<string, { revenue: number, volume: number }> = {};
    const customerStats: Record<string, { name: string, spend: number }> = {};

    orders.forEach(order => {
      // Estatísticas de Clientes
      if (!customerStats[order.customerId]) {
        customerStats[order.customerId] = { name: order.customerName, spend: 0 };
      }
      customerStats[order.customerId].spend += order.total;

      // Estatísticas de Produtos
      order.items.forEach(item => {
        if (!productStats[item.name]) productStats[item.name] = { revenue: 0, volume: 0 };
        productStats[item.name].revenue += item.price * item.quantity;
        productStats[item.name].volume += item.quantity;
      });
    });

    const chartData = Object.entries(productStats).map(([name, data]) => ({
      name,
      ...data
    })).sort((a, b) => b.revenue - a.revenue);

    const topCustomer = Object.values(customerStats).sort((a, b) => b.spend - a.spend)[0] || { name: 'N/A', spend: 0 };

    return { totalRevenue, totalOrders, chartData, topCustomer };
  }, [context?.orders]);

  const COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Análise de Negócio</h1>
          <p className="text-slate-500">Métricas de desempenho em tempo real - {company?.name}</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest">
          Moeda: {company?.currency} | IVA: {company?.taxRate}%
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Receita Bruta</p>
          <h3 className="text-3xl font-bold text-blue-600 mt-1">
            {company?.currency} {stats.totalRevenue.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
          </h3>
          <div className="mt-4 flex items-center text-emerald-500 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-lg w-fit">
            Simulado AGT
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Top Cliente</p>
          <h3 className="text-xl font-bold text-slate-800 mt-1 truncate" title={stats.topCustomer.name}>
            {stats.topCustomer.name}
          </h3>
          <p className="text-xs font-bold text-slate-400 mt-1">Total: {company?.currency} {stats.topCustomer.spend.toFixed(2)}</p>
          <div className="mt-2 flex items-center text-blue-500 text-xs font-bold">
            Fidelidade Alta
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Pedidos Totais</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{stats.totalOrders}</h3>
          <div className="mt-4 flex items-center text-slate-400 text-xs font-bold">
            Ticket Médio: {company?.currency} {(stats.totalRevenue / (stats.totalOrders || 1)).toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Conformidade AGT</p>
          <h3 className="text-3xl font-bold text-emerald-600 mt-1">100%</h3>
          <div className="mt-4 flex items-center text-emerald-500 text-xs font-bold">
            Ficheiro SAF-T Pronto
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
            Receita por Produto ({company?.currency})
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(value: any) => [`${company?.currency} ${Number(value).toFixed(2)}`, 'Receita']}
                />
                <Bar dataKey="revenue" radius={[10, 10, 0, 0]}>
                  {stats.chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <div className="w-2 h-6 bg-emerald-600 rounded-full"></div>
            Volume de Vendas (unid/kg)
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={stats.chartData} 
                  innerRadius={100} 
                  outerRadius={140} 
                  paddingAngle={8} 
                  dataKey="volume"
                  stroke="none"
                >
                  {stats.chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
