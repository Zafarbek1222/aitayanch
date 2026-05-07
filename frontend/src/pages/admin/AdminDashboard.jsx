import { useState, useEffect } from 'react';
import { Users, FileText, UserCheck, TrendingUp, AlertTriangle, Clock, CheckCircle, BarChart3 } from 'lucide-react';
import { issueAPI } from '../../api/endpoints.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await issueAPI.getStats();
        setStats(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { label: 'Jami foydalanuvchilar', value: stats?.totalUsers || 0, icon: Users, color: 'bg-pink-100 text-pink-600', sub: `${stats?.activeUsers || 0} faol` },
    { label: 'Jami muammolar', value: stats?.totalIssues || 0, icon: FileText, color: 'bg-blue-100 text-blue-600', sub: `${stats?.pendingIssues || 0} kutilmoqda` },
    { label: 'Jami xodimlar', value: stats?.totalStaff || 0, icon: UserCheck, color: 'bg-purple-100 text-purple-600' },
    { label: 'Hal qilish darajasi', value: `${stats?.resolutionRate || 0}%`, icon: TrendingUp, color: 'bg-emerald-100 text-emerald-600' },
  ];

  const issueBreakdown = [
    { label: 'Kutish', value: stats?.pendingIssues || 0, color: 'bg-amber-500' },
    { label: 'Jarayonda', value: stats?.inProgressIssues || 0, color: 'bg-blue-500' },
    { label: 'Yakunlangan', value: stats?.completedIssues || 0, color: 'bg-emerald-500' },
    { label: 'Qayta ochilgan', value: stats?.reopenedIssues || 0, color: 'bg-red-500' },
    { label: 'Yoʻnaltirilgan', value: stats?.redirectedIssues || 0, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin paneli</h1>
        <p className="text-gray-500 mt-1">Tizim koʻrinishi va monitoringi</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="card !p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon size={22} />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
            {stat.sub && <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Issue breakdown */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 size={18} /> Muammo tafsilotlari
          </h3>
          <div className="space-y-3">
            {issueBreakdown.map((item) => {
              const total = stats?.totalIssues || 1;
              const pct = ((item.value / total) * 100).toFixed(0);
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                    <span className="text-sm text-gray-500">{item.value} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`${item.color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Staff activity */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <UserCheck size={18} /> Xodimlar faoliyati
          </h3>
          <div className="space-y-3">
            {(stats?.staffActivity || []).length === 0 ? (
              <p className="text-gray-500 text-sm">Xodimlar maʼlumoti mavjud emas</p>
            ) : (
              (stats?.staffActivity || []).map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <UserCheck size={14} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{s.name}</p>
                      <p className="text-xs text-gray-400">
                        Oxirgi kirish: {s.lastLogin ? new Date(s.lastLogin).toLocaleDateString() : 'Hech qachon'}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-600">{s.assignedCount || 0} muammo</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(stats?.pendingIssues > 0) && (
        <div className="card border-2 border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-600" />
            <div>
              <p className="font-semibold text-amber-800">E'tibor talab qiladi</p>
              <p className="text-sm text-amber-600">{stats.pendingIssues} muammo kutilmoqda va biriktirish kerak boʻlishi mumkin.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
