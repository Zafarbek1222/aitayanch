import { useState, useEffect } from 'react';
import { Search, Filter, FileText } from 'lucide-react';
import { issueAPI, userAPI, locationAPI, categoryAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const AdminIssues = () => {
  const [issues, setIssues] = useState([]);
  const [staff, setStaff] = useState([]);
  const [locations, setLocations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ status: '', locationId: '', categoryId: '', search: '', startDate: '', endDate: '' });
  const [assigningIssueId, setAssigningIssueId] = useState(null);
  const [assignStaffId, setAssignStaffId] = useState('');

  const fetchIssues = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.status) params.status = filters.status;
      if (filters.locationId) params.locationId = filters.locationId;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.search) params.search = filters.search;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const { data } = await issueAPI.getAllIssues(params);
      setIssues(data.data || []);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [staffRes, locRes, catRes] = await Promise.all([
          userAPI.getStaffMembers({ page: 1, limit: 50 }),
          locationAPI.getActiveLocations(),
          categoryAPI.getActiveCategories(),
        ]);
        setStaff(staffRes.data.data || []);
        setLocations(locRes.data.data || []);
        setCategories(catRes.data.data || []);
      } catch {}
    };
    init();
    fetchIssues();
  }, []);

  useEffect(() => { fetchIssues(); }, [filters.status, filters.locationId, filters.categoryId, filters.startDate, filters.endDate]);

  const handleAssign = async (issueId) => {
    if (!assignStaffId) { toast.error('Select a staff member'); return; }
    try {
      await issueAPI.assignIssue(issueId, { staffId: assignStaffId });
      toast.success('Issue assigned');
      setAssigningIssueId(null);
      setAssignStaffId('');
      fetchIssues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Barcha muammolar</h1>

      {/* Filters */}
      <div className="card !p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={16} className="text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Muammolarni qidirish..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input-field !pl-9 !py-2 !text-sm" />
          </div>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input-field !py-2 !text-sm">
            <option value="">Barcha holatlar</option>
            <option value="pending">Kutilmoqda</option>
            <option value="in_progress">Jarayonda</option>
            <option value="completed">Tugatildi</option>
            <option value="reopened">Qayta ochilgan</option>
            <option value="redirected">Yoʻnaltirildi</option>
          </select>
          <select value={filters.locationId} onChange={(e) => setFilters({ ...filters, locationId: e.target.value })} className="input-field !py-2 !text-sm">
            <option value="">Barcha manzillar</option>
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })} className="input-field !py-2 !text-sm">
            <option value="">Barcha kategoriyalar</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nameUz || c.name}</option>)}
          </select>
          <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="input-field !py-2 !text-sm" placeholder="Start date" />
          <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="input-field !py-2 !text-sm" placeholder="End date" />
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={() => fetchIssues()} className="btn-primary !py-2 !px-4 !text-sm">Apply</button>
          <button onClick={() => setFilters({ status: '', locationId: '', categoryId: '', search: '', startDate: '', endDate: '' })} className="btn-secondary !py-2 !px-4 !text-sm">Clear</button>
        </div>
      </div>

      {/* Issues list */}
      <div className="space-y-3">
        {issues.length === 0 ? (
          <div className="card text-center py-12"><FileText size={48} className="text-gray-300 mx-auto mb-3" /><p className="text-gray-500">Muammolar topilmadi</p></div>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="card !p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 font-medium line-clamp-2">{issue.description}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <StatusBadge status={issue.status} />
                    {issue.category && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: issue.category.color + '20', color: issue.category.color }}>{issue.category.nameUz || issue.category.name}</span>}
                    <span className="text-xs text-gray-400 capitalize">{issue.priority === 'low' ? 'past' : issue.priority === 'medium' ? 'oʻrtacha' : issue.priority === 'high' ? 'yuqori' : 'shoshilinch'}</span>
                    <span className="text-xs text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</span>
                    <span className="text-xs text-gray-500">Foydalanuvchi: {issue.user?.name || 'Nomaʼlum'}</span>
                    {issue.assignedStaff && <span className="text-xs text-blue-500">Xodim: {issue.assignedStaff.name}</span>}
                    {issue.location && <span className="text-xs text-gray-500">{issue.location.name}</span>}
                  </div>
                </div>
                {!issue.assignedStaffId && (
                  <div className="shrink-0">
                    {assigningIssueId === issue.id ? (
                      <div className="flex items-center gap-2">
                        <select value={assignStaffId} onChange={(e) => setAssignStaffId(e.target.value)} className="input-field !py-1.5 !text-xs !w-40">
                          <option value="">Xodimni tanlang...</option>
                          {staff.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <button onClick={() => handleAssign(issue.id)} className="btn-primary !py-1.5 !px-3 !text-xs">Biriktirish</button>
                        <button onClick={() => { setAssigningIssueId(null); setAssignStaffId(''); }} className="btn-secondary !py-1.5 !px-3 !text-xs">Bekor qilish</button>
                      </div>
                    ) : (
                      <button onClick={() => setAssigningIssueId(issue.id)} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-200 transition-colors">
                        Xodimni biriktirish
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={fetchIssues} />
    </div>
  );
};

export default AdminIssues;
