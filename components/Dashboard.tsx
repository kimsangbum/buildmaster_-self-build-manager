import React, { useMemo } from 'react';
import { ConstructionLog, SummaryStats, ExpenseCategory } from '../types';
import { formatCurrency } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { Wallet, Hammer, UserCheck, Truck } from 'lucide-react';

interface DashboardProps {
  logs: ConstructionLog[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

const Dashboard: React.FC<DashboardProps> = ({ logs }) => {

  const stats: SummaryStats = useMemo(() => {
    return logs.reduce((acc, log) => {
      acc.totalMaterial += log.costs.material;
      acc.totalLabor += log.costs.labor;
      acc.totalEquipment += log.costs.equipment;
      acc.totalOther += log.costs.other;
      acc.totalCost += (log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other);
      return acc;
    }, {
      totalCost: 0,
      totalMaterial: 0,
      totalLabor: 0,
      totalEquipment: 0,
      totalOther: 0,
    });
  }, [logs]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    logs.forEach(log => {
      const total = log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other;
      map.set(log.category, (map.get(log.category) || 0) + total);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [logs]);

  const recentDailyData = useMemo(() => {
     // Sort by date and take last 7 entries for simplicity, or aggregate by date
     const map = new Map<string, number>();
     logs.forEach(log => {
        const total = log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other;
        map.set(log.date, (map.get(log.date) || 0) + total);
     });
     return Array.from(map.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-7)
        .map(([date, amount]) => ({ date: date.substring(5), amount })); // Remove Year for shorter labels
  }, [logs]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800">공사 현황 대시보드</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">총 누적 공사비</h3>
            <Wallet className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalCost)}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">재료비 누적</h3>
            <Hammer className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalMaterial)}</p>
          <p className="text-xs text-slate-400 mt-1">전체의 {stats.totalCost > 0 ? ((stats.totalMaterial / stats.totalCost) * 100).toFixed(1) : 0}%</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">인건비 누적</h3>
            <UserCheck className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalLabor)}</p>
           <p className="text-xs text-slate-400 mt-1">전체의 {stats.totalCost > 0 ? ((stats.totalLabor / stats.totalCost) * 100).toFixed(1) : 0}%</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">장비/기타 비용</h3>
            <Truck className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalEquipment + stats.totalOther)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">공정별 비용 분포</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">데이터가 없습니다.</div>
          )}
        </div>

        {/* Daily Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">최근 일별 지출 추이</h3>
          {recentDailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recentDailyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis hide />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">데이터가 없습니다.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
