import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, MapPin, MessageSquare, CheckCircle } from 'lucide-react';
import { issueAPI } from '../../api/endpoints.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const UserIssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await issueAPI.getIssueById(id);
        setIssue(data.data);
      } catch (error) { console.error(error); } finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const handleConfirmResolution = async (resolved) => {
    try {
      await issueAPI.confirmResolution(id, { resolved });
      fetchIssue();
    } catch (error) { console.error(error); }
  };

  const fetchIssue = async () => {
    try {
      const { data } = await issueAPI.getIssueById(id);
      setIssue(data.data);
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
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <StatusBadge status={issue.status} />
            <span className="ml-3 text-xs text-gray-400 capitalize">{issue.priority} priority</span>
          </div>
          <span className="text-sm text-gray-400">{format(new Date(issue.createdAt), 'MMM d, yyyy h:mm a')}</span>
        </div>

        <p className="text-gray-900 leading-relaxed">{issue.description}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Holat</p>
            <StatusBadge status={issue.status} />
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Muhimlik</p>
            <span className="text-sm font-medium text-gray-900 capitalize">{issue.priority === 'low' ? 'past' : issue.priority === 'medium' ? 'oʻrtacha' : issue.priority === 'high' ? 'yuqori' : 'shoshilinch'}</span>
          </div>
          {issue.category && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Kategoriya</p>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: issue.category.color + '20', color: issue.category.color }}>{issue.category.nameUz || issue.category.name}</span>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-500 mb-1">Yaratilgan</p>
            <span className="text-sm font-medium text-gray-900">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</span>
          </div>
          {issue.completedAt && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Tugatildi</p>
              <span className="text-sm font-medium text-gray-900">{format(new Date(issue.completedAt), 'MMM d, yyyy')}</span>
            </div>
          )}
        </div>

        {issue.assignedStaff && (
          <div className="flex items-center gap-2">
            <User size={16} className="text-blue-500" />
            <span className="text-sm text-gray-600">Staff: <strong>{issue.assignedStaff.name}</strong></span>
          </div>
        )}
        {issue.location && (
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-gray-400" />
            <span className="text-sm text-gray-600">{issue.location.name}</span>
          </div>
        )}
        {issue.reopenedCount > 0 && (
          <div className="text-sm text-red-500 font-medium">Reopened {issue.reopenedCount} time(s)</div>
        )}
      </div>

      {/* Resolution confirmation */}
      {issue.status === 'completed' && issue.userConfirmedResolved === null && (
        <div className="card border-2 border-emerald-200 bg-emerald-50/50">
          <div className="flex items-start gap-3">
            <CheckCircle size={20} className="text-emerald-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Bu muammo hal qilindi mi?</p>
              <div className="flex gap-3 mt-3">
                <button onClick={() => handleConfirmResolution(true)} className="btn-primary !py-2 !px-4 !text-sm">Ha, hal qilindi</button>
                <button onClick={() => handleConfirmResolution(false)} className="btn-danger !py-2 !px-4 !text-sm">Yoʻq, hal qilinmadi</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      {issue.notes && issue.notes.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Eslatmalar va yangilanishlar</h2>
          {issue.notes.length === 0 ? (
            <p className="text-gray-500 text-sm">Hali eslatmalar yoʻq</p>
          ) : (
            <div className="space-y-3">
              {issue.notes.map((note) => (
                <div key={note.id} className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-700">{note.content}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    By {note.staff?.name || 'Staff'} &middot; {format(new Date(note.createdAt), 'MMM d, h:mm a')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserIssueDetail;
