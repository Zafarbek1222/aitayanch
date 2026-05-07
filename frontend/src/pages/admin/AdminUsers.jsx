import { useState, useEffect } from 'react';
import { Users, Search } from 'lucide-react';
import { userAPI } from '../../api/endpoints.js';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await userAPI.getAllUsers({ page, limit: 10, search });
      setUsers(data.data || []);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Foydalanuvchilar</h1>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Foydalanuvchilarni qidirish..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-9" />
        </div>
        <button onClick={() => fetchUsers()} className="btn-primary !py-2">Qidirish</button>
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Ism</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Telefon</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Lokatsiya</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Holat</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Oxirgi kirish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <Users size={18} className="text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.phone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        {user.isActive ? 'Faol' : 'Nofaol'}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">Oxirgi kirish: {user.lastLogin ? format(new Date(user.lastLogin), 'MMM d') : 'Hech qachon'}</p>
                    </div>
                  </div>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={fetchUsers} />
    </div>
  );
};

export default AdminUsers;
