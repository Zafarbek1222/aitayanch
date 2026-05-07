import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Clock, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { issueAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const UserDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const { data } = await issueAPI.getUserIssues({ page: 1, limit: 10 });
      setIssues(data.data || []);
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);
    try {
      await issueAPI.createIssue({ description, priority });
      setDescription('');
      setPriority('medium');
      setShowForm(false);
      fetchIssues();
    } catch {} finally {
      setSubmitting(false);
    }
  };

  const statusCounts = issues.reduce((acc, i) => {
    acc[i.status] = (acc[i.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mening panelim</h1>
          <p className="text-gray-500 mt-1">Xabar qilingan muammolarni kuzating va boshqaring</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Muammo xabar qilish
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Jami', count: issues.length, icon: FileText, color: 'bg-gray-100 text-gray-600' },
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

      {/* New issue form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Yangi muammo xabar qilish</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tavsif</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Muammoni batafsil tavsiflang..."
                  required
                  minLength={10}
                />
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
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">
                  {submitting ? 'Yuborilmoqda...' : 'Yuborish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolution confirmation prompts */}
      {issues.filter((i) => i.status === 'completed' && i.userConfirmedResolved === null).map((issue) => (
        <div key={issue.id} className="card border-2 border-emerald-200 bg-emerald-50/50">
          <div className="flex items-start gap-3">
            <CheckCircle size={20} className="text-emerald-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Muammoningiz hal qilindi mi?</p>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{issue.description}</p>
              <div className="flex gap-3 mt-3">
                <button
                  onClick={async () => {
                    try {
                      await issueAPI.confirmResolution(issue.id, { resolved: true });
                      fetchIssues();
                    } catch {}
                  }}
                  className="btn-primary !py-2 !px-4 !text-sm"
                >
                  Ha, hal qilindi
                </button>
                <button
                  onClick={async () => {
                    try {
                      await issueAPI.confirmResolution(issue.id, { resolved: false });
                      fetchIssues();
                    } catch {}
                  }}
                  className="btn-danger !py-2 !px-4 !text-sm"
                >
                  Yoʻq, hal qilinmadi
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Issues list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Soʻnggi muammolar</h2>
          <Link to="/user/issues" className="text-primary-600 text-sm font-medium hover:text-primary-700 flex items-center gap-1">
            Barchasini koʻrish <ArrowRight size={14} />
          </Link>
        </div>
        {issues.length === 0 ? (
          <div className="card text-center py-12">
            <FileText size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Hali muammolar xabar qilinmagan</p>
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4">Birinchi muammoni xabar qiling</button>
          </div>
        ) : (
          issues.slice(0, 5).map((issue) => (
            <Link key={issue.id} to={`/user/issues/${issue.id}`} className="card flex items-center gap-4 !p-4 hover:border-primary-200">
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-medium line-clamp-1">{issue.description}</p>
                <div className="flex items-center gap-3 mt-2">
                  <StatusBadge status={issue.status} />
                  <span className="text-xs text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </div>
              <ArrowRight size={16} className="text-gray-400 shrink-0" />
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
