import React from 'react';
import { useApp } from '../services/AppContext';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, PieChart, Pie, Cell 
} from 'recharts';
import { Download, Printer, FileText } from 'lucide-react';
import { exportToCSV, exportToDoc, printPDF } from '../utils/exportUtils';

const Dashboard: React.FC = () => {
  const { companyConfig, inventory, suppliers } = useApp();
  
  // Mock Data for Charts
  const salesData = [
    { name: 'Mon', sales: 4000, supply: 2400 },
    { name: 'Tue', sales: 3000, supply: 1398 },
    { name: 'Wed', sales: 2000, supply: 9800 },
    { name: 'Thu', sales: 2780, supply: 3908 },
    { name: 'Fri', sales: 1890, supply: 4800 },
    { name: 'Sat', sales: 2390, supply: 3800 },
    { name: 'Sun', sales: 3490, supply: 4300 },
  ];

  const stockAgingData = [
    { name: '0-7 Days', stock: 400 },
    { name: '8-14 Days', stock: 300 },
    { name: '15-30 Days', stock: 300 },
    { name: '30+ Days', stock: 200 },
  ];

  const supplierPerformanceData = suppliers.map(s => ({
    name: s.name,
    score: s.rating * 20 // Convert 5 star to 100 scale
  }));

  const COLORS = [companyConfig.primaryColor, '#111827', '#9CA3AF', '#E5E7EB'];

  const handleExport = (type: 'csv' | 'doc') => {
    const data = salesData.map(d => ({ Date: d.name, Sales: d.sales, Supply: d.supply }));
    if (type === 'csv') exportToCSV(data, 'Sales_Report');
    if (type === 'doc') exportToDoc('Sales Report', data, 'Sales_Report');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Business Analytics</h2>
          <p className="text-slate-500">Real-time insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
            <button onClick={() => handleExport('csv')} className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-slate-50 text-sm">
                <Download size={16}/> Excel
            </button>
            <button onClick={() => handleExport('doc')} className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-slate-50 text-sm">
                <FileText size={16}/> Word
            </button>
            <button onClick={printPDF} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 text-sm">
                <Printer size={16}/> Print PDF
            </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
            { label: 'Total Stock Value', value: '$124,500', trend: '+12%' },
            { label: 'Pending Deliveries', value: '24', trend: '-5%' },
            { label: 'Low Stock Alerts', value: '3', trend: '+1' },
            { label: 'Supplier Rating Avg', value: '4.2/5.0', trend: 'Stable' },
        ].map((kpi, idx) => (
            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm">{kpi.label}</p>
                <h3 className="text-2xl font-bold mt-1">{kpi.value}</h3>
                <span className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${kpi.trend.includes('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {kpi.trend} vs last month
                </span>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales vs Supply Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
            <h3 className="text-lg font-semibold mb-4">Sales vs Supply Trends</h3>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                    <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={companyConfig.primaryColor} stopOpacity={0.8}/>
                            <stop offset="95%" stopColor={companyConfig.primaryColor} stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#111827" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend />
                    <Area type="monotone" dataKey="sales" stroke={companyConfig.primaryColor} fillOpacity={1} fill="url(#colorSales)" />
                    <Area type="monotone" dataKey="supply" stroke="#111827" fillOpacity={1} fill="url(#colorSupply)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>

        {/* Stock Aging */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
            <h3 className="text-lg font-semibold mb-4">Inventory Aging Report</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockAgingData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB"/>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="stock" fill={companyConfig.primaryColor} radius={[0, 4, 4, 0]} barSize={32} />
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Supplier Performance */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
            <h3 className="text-lg font-semibold mb-4">Supplier Performance Score (0-100)</h3>
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={supplierPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#111827" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
             <h3 className="text-lg font-semibold mb-4">Inventory Health</h3>
             <div className="flex items-center justify-center h-full pb-8">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={[
                                { name: 'Good', value: inventory.filter(i => i.status === 'Good').length },
                                { name: 'Quarantine', value: inventory.filter(i => i.status === 'Quarantine').length },
                                { name: 'Expired', value: inventory.filter(i => i.status === 'Expired').length },
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            <Cell fill={companyConfig.primaryColor} />
                            <Cell fill="#111827" />
                            <Cell fill="#EF4444" />
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
