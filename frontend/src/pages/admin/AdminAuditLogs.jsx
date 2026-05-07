import { useState, useEffect } from 'react';
import { ScrollText, Search, Filter } from 'lucide-react';
import { auditLogAPI } from '../../api/endpoints.js';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (actionFilter) params.action = actionFilter;
      const { data } = await auditLogAPI.getAuditLogs(params);
      setLogs(data.data || []);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchLogs(); }, [actionFilter]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Audit jurnali</h1>

      <div className="card !p-4 space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Jurnallarni qidirish..."
              className="input-field"
            />
          </div>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="input-field">
            <option value="">Barcha amallar</option>
            <option value="CREATE_ISSUE">Yaratish</option>
            <option value="UPDATE_ISSUE_STATUS">Yangilash</option>
            <option value="ASSIGN_ISSUE">Taqsimlash</option>
            <option value="CREATE_STAFF">Xodim yaratish</option>
            <option value="UPDATE_STAFF">Xodim ma'lumotlarini yangilash</option>
            <option value="DELETE_STAFF">Xodimni o'chirish</option>
            <option value="CREATE_LOCATION">Lokatsiya yaratish</option>
            <option value="UPDATE_LOCATION">Lokatsiya ma'lumotlarini yangilash</option>
            <option value="DELETE_LOCATION">Lokatsiyani o'chirish</option>
          </select>
        </div>

        <div className="card overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Amal</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Resurs</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Foydalanuvchi</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">IP manzil</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Sana</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.length === 0 ? (
                  <div className="card text-center py-12"><ScrollText size={48} className="text-gray-300 mx-auto mb-3" /><p className="text-gray-500">Jurnallar topilmadi</p></div>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium bg-indigo-100 text-indigo-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{log.resource}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{log.user?.name || '-'} <span className="text-gray-400">({log.user?.role})</span></td>
                      <td className="px-6 py-4 text-sm text-gray-400 font-mono">{log.ipAddress || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={fetchLogs} />
    </div>
  );
};

export default AdminAuditLogs;
