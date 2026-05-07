import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Filter } from 'lucide-react';
import { issueAPI, categoryAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const UserIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchIssues = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await issueAPI.getUserIssues(params);
      setIssues(data.data || []);
      setPagination(data.pagination);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIssues(); }, [statusFilter]);

  useEffect(() => {
    categoryAPI.getActiveCategories().then(res => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await issueAPI.createIssue({ description, priority, categoryId: categoryId || undefined });
      setDescription(''); setPriority('medium'); setCategoryId(''); setShowForm(false);
      fetchIssues();
    } catch {} finally { setSubmitting(false); }
  };

  const handleConfirmResolution = async (issueId, resolved) => {
    try {
      await issueAPI.confirmResolution(issueId, { resolved });
      fetchIssues();
    } catch {}
  };

  if (loading && issues.length === 0) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mening muammolarim</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Yangi muammo
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <Filter size={16} className="text-gray-400" />
        {['', 'pending', 'in_progress', 'completed', 'reopened'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              statusFilter === s ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s === '' ? 'Barchasi' : s === 'pending' ? 'Kutilmoqda' : s === 'in_progress' ? 'Jarayonda' : s === 'completed' ? 'Tugatildi' : 'Qayta ochilgan'}
          </button>
        ))}
      </div>

      {/* New issue modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Yangi muammo xabar qilish</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tavsif</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input-field resize-none" placeholder="Muammoni tavsiflang..." required minLength={10} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategoriya</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
                  <option value="">Kategoriya tanlang (ixtiyoriy)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameUz || c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Muhimlik darajasi</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field">
                  <option value="low">Past</option>
                  <option value="medium">Oʻrtacha</option>
                  <option value="high">Yuqori</option>
                  <option value="urgent">Shoshilinch</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Bekor qilish</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">{submitting ? 'Yuborilmoqda...' : 'Yuborish'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issues */}
      <div className="space-y-3">
        {issues.length === 0 ? (
          <div className="card text-center py-12">
            <FileText size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Muammolar topilmadi</p>
          </div>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="card !p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <Link to={`/user/issues/${issue.id}`} className="text-gray-900 font-medium hover:text-primary-600 transition-colors line-clamp-2">
                    {issue.description}
                  </Link>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <StatusBadge status={issue.status} />
                    {issue.category && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: issue.category.color + '20', color: issue.category.color }}>{issue.category.nameUz || issue.category.name}</span>}
                    <span className="text-xs text-gray-400 capitalize">{issue.priority === 'low' ? 'past' : issue.priority === 'medium' ? 'oʻrtacha' : issue.priority === 'high' ? 'yuqori' : 'shoshilinch'} muhimlik</span>
                    <span className="text-xs text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</span>
                    {issue.assignedStaff && <span className="text-xs text-blue-500">Biriktirildi: {issue.assignedStaff.name}</span>}
                  </div>
                </div>
                {issue.status === 'completed' && issue.userConfirmedResolved === null && (
                  <div className="flex flex-col gap-2 shrink-0">
                    <button onClick={() => handleConfirmResolution(issue.id, true)} className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg font-medium hover:bg-emerald-200 transition-colors">Hal qilindi</button>
                    <button onClick={() => handleConfirmResolution(issue.id, false)} className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg font-medium hover:bg-red-200 transition-colors">Hal qilinmadi</button>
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

export default UserIssues;
