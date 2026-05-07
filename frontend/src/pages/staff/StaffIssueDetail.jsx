import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, MapPin, MessageSquare, Send, CornerUpRight } from 'lucide-react';
import { issueAPI, userAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import useAuthStore from '../../store/authStore.js';

const StaffIssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [issue, setIssue] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteContent, setNoteContent] = useState('');
  const [isInternal, setIsInternal] = useState(true);
  const [showRedirect, setShowRedirect] = useState(false);
  const [redirectStaffId, setRedirectStaffId] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [issueRes, staffRes] = await Promise.all([
          issueAPI.getIssueById(id),
          userAPI.getStaffMembers({ page: 1, limit: 50 }),
        ]);
        setIssue(issueRes.data.data);
        setStaff(staffRes.data.data || []);
      } catch (error) { console.error(error); } finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const { data } = await issueAPI.getIssueById(id);
      setIssue(data.data);
    } catch (error) { console.error(error); }
  };

  const handleUpdateStatus = async (status) => {
    try {
      await issueAPI.updateIssueStatus(id, { status });
      fetchIssue();
    } catch (error) { console.error(error); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    try {
      await issueAPI.addIssueNote(id, { content: noteContent, isInternal });
      setNoteContent('');
      fetchIssue();
    } catch (error) { console.error(error); }
  };

  const handleRedirect = async (targetStaffId) => {
    try {
      await issueAPI.updateIssueStatus(id, { status: 'redirected', reassignedFromStaffId: user.id, assignedStaffId: targetStaffId });
      toast.success('Muammo muvaffaqiyatli yoʻnaltirildi');
      fetchIssue();
    } catch (error) { console.error(error); }
  };

  if (loading) return <LoadingSpinner />;

  if (!issue) return <div className="card text-center py-12"><p className="text-gray-500">Muammo topilmadi</p></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Muammo tafsilotlari</h1>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <StatusBadge status={issue.status} />
            <span className="ml-3 text-xs text-gray-400 capitalize">{issue.priority === 'low' ? 'past' : issue.priority === 'medium' ? 'oʻrtacha' : issue.priority === 'high' ? 'yuqori' : 'shoshilinch'} muhimlik</span>
          </div>
          <span className="text-sm text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy h:mm a')}</span>
        </div>

        <p className="text-gray-900 leading-relaxed">{issue.description}</p>

        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <User size={16} className="text-gray-400" />
            <span className="text-sm text-gray-600">Foydalanuvchi: <strong>{issue.user?.name || 'Nomaʼlum'}</strong></span>
          </div>
          {issue.location && (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-gray-400" />
              <span className="text-sm text-gray-600">{issue.location.name}</span>
            </div>
          )}
          {issue.category && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: issue.category.color }} />
              <span className="text-sm text-gray-600">{issue.category.nameUz || issue.category.name}</span>
            </div>
          )}
          {issue.reassignedFromStaff && (
            <div className="text-sm text-purple-600">Redirected from: {issue.reassignedFromStaff.name}</div>
          )}
          {issue.reopenedCount > 0 && (
            <div className="text-sm text-red-500 font-medium">Reopened {issue.reopenedCount} time(s)</div>
          )}
        </div>

        {/* Action buttons */}
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Holatni yangilash</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleUpdateStatus('pending')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${issue.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Kutilmoqda</button>
          <button onClick={() => handleUpdateStatus('in_progress')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${issue.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Jarayonda</button>
          <button onClick={() => handleUpdateStatus('completed')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${issue.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Tugatildi</button>
        </div>

        {/* Redirect modal */}
        {showRedirect && (
          <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Boshqa xodimga yoʻnaltirish</h2>
            <div className="flex gap-2">
              <select value={redirectStaffId} onChange={(e) => setRedirectStaffId(e.target.value)} className="input-field flex-1">
                <option value="">Xodimni tanlang...</option>
                {staff.filter((s) => s.id !== issue.assignedStaff?.id).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <button onClick={() => redirectStaffId && handleRedirect(redirectStaffId)} disabled={!redirectStaffId} className="btn-primary disabled:opacity-50">
                Yoʻnaltirish
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Eslatma qoʻshish</h2>
        <form onSubmit={handleAddNote} className="space-y-3">
          <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} rows={3} className="input-field resize-none" placeholder="Eslatma qoʻshing..." required />
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} className="w-4 h-4 rounded border-gray-300" />
              Ichki eslatma (faqat xodimlar uchun)
            </label>
          </div>
          <button type="submit" className="btn-primary w-full">Qoʻshish</button>
        </form>

        <div className="space-y-3">
          {(issue.notes || []).map((note) => (
            <div key={note.id} className={`p-3 rounded-xl ${note.isInternal ? 'bg-amber-50 border border-amber-200' : 'bg-blue-50 border border-blue-200'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-gray-600">{note.staff?.name}</span>
                {note.isInternal && <span className="text-xs bg-amber-200 text-amber-700 px-1.5 py-0.5 rounded">Internal</span>}
              </div>
              <p className="text-sm text-gray-700">{note.content}</p>
              <p className="text-xs text-gray-400 mt-2">
                {note.staff?.name || 'Xodim'} tomonidan {note.isInternal && '(Ichki)'} &middot; {format(new Date(note.createdAt), 'MMM d, h:mm a')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StaffIssueDetail;
