import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { issueAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const StaffDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await issueAPI.getStaffIssues({ page: 1, limit: 50 });
        setIssues(data.data || []);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  const statusCounts = issues.reduce((acc, i) => { acc[i.status] = (acc[i.status] || 0) + 1; return acc; }, {});

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Xodim paneli</h1>
        <p className="text-gray-500 mt-1">Biriktirilgan muammolaringizni boshqaring</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Biriktirilgan', count: issues.length, icon: FileText, color: 'bg-gray-100 text-gray-600' },
          { label: 'Kutilmoqda', count: statusCounts.pending || 0, icon: Clock, color: 'bg-amber-100 text-amber-600' },
          { label: 'Jarayonda', count: statusCounts.in_progress || 0, icon: AlertCircle, color: 'bg-blue-100 text-blue-600' },
          { label: 'Tugatildi', count: statusCounts.completed || 0, icon: CheckCircle, color: 'bg-emerald-100 text-emerald-600' },
        ].map((stat) => (
          <div key={stat.label} className="card !p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Faol muammolar</h2>
          <Link to="/staff/issues" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
            Barchasini koʻrish <ArrowRight size={14} />
          </Link>
        </div>

        {issues.filter((i) => i.status !== 'completed').length === 0 ? (
          <div className="card text-center py-12">
            <CheckCircle size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Faol muammolar yoʻq</p>
          </div>
        ) : (
          issues.filter((i) => i.status !== 'completed').slice(0, 10).map((issue) => (
            <Link key={issue.id} to={`/staff/issues/${issue.id}`} className="card flex items-center gap-4 !p-4 hover:border-blue-200">
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-medium line-clamp-1">{issue.description}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <StatusBadge status={issue.status} />
                  <span className="text-xs text-gray-400">{format(new Date(issue.createdAt), 'MMM d')}</span>
                  <span className="text-xs text-gray-500">Kimdan: {issue.user?.name || 'Foydalanuvchi'}</span>
                </div>
              </div>
              <Link to={`/staff/issues/${issue.id}`} className="btn-secondary !py-2 !px-3 !text-sm">Koʻrish</Link>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default StaffDashboard;
