import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Filter } from 'lucide-react';
import { issueAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const StaffIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchIssues = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await issueAPI.getStaffIssues(params);
      setIssues(data.data || []);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchIssues(); }, [statusFilter]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Biriktirilgan muammolar</h1>

      <div className="flex items-center gap-3 flex-wrap">
        <Filter size={16} className="text-gray-400" />
        {['', 'pending', 'in_progress', 'completed', 'reopened', 'redirected'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              statusFilter === s ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s === '' ? 'Barchasi' : s === 'pending' ? 'Kutilmoqda' : s === 'in_progress' ? 'Jarayonda' : s === 'completed' ? 'Tugatildi' : s === 'reopened' ? 'Qayta ochilgan' : 'Yoʻnaltirildi'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {issues.length === 0 ? (
          <div className="card text-center py-12"><FileText size={48} className="text-gray-300 mx-auto mb-3" /><p className="text-gray-500">Muammolar topilmadi</p></div>
        ) : (
          issues.map((issue) => (
            <Link key={issue.id} to={`/staff/issues/${issue.id}`} className="card flex items-center gap-4 !p-4 hover:border-blue-200">
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-medium line-clamp-1">{issue.description}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <StatusBadge status={issue.status} />
                  {issue.category && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: issue.category.color + '20', color: issue.category.color }}>{issue.category.nameUz || issue.category.name}</span>}
                  <span className="text-xs text-gray-500">Kimdan: {issue.user?.name}</span>
                  <span className="text-xs text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</span>
                  {issue.reassignedFromStaff && <span className="text-xs text-purple-500">Yoʻnaltirildi: {issue.reassignedFromStaff.name}</span>}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={fetchIssues} />
    </div>
  );
};

export default StaffIssues;
