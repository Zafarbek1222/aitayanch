import { useState, useEffect } from 'react';
import { UserPlus, Search, Pencil, Trash2, X } from 'lucide-react';
import { userAPI, locationAPI } from '../../api/endpoints.js';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const AdminStaff = () => {
  const [staff, setStaff] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', locationId: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await userAPI.getStaffMembers({ page, limit: 10, search });
      setStaff(data.data || []);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await locationAPI.getActiveLocations();
        setLocations(data.data || []);
      } catch {}
      fetchStaff();
    };
    init();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ name: '', email: '', phone: '', password: '', locationId: '' });
    setShowForm(true);
  };

  const openEditForm = (s) => {
    setEditingId(s.id);
    setForm({ name: s.name, email: s.email || '', phone: s.phone, password: '', locationId: s.locationId || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        const updateData = { ...form };
        if (!updateData.password) delete updateData.password;
        await userAPI.updateStaff(editingId, updateData);
        toast.success('Xodim yangilandi');
      } else {
        await userAPI.createStaff(form);
        toast.success('Xodim yaratildi');
      }
      setShowForm(false);
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Amal bajarilmadi');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu xodimni oʻchirishni xohlaysizmi?')) return;
    try {
      await userAPI.deleteStaff(id);
      toast.success('Xodim oʻchirildi');
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'O\'chirishda xatolik');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Xodimlarni boshqarish</h1>
        <button onClick={openCreateForm} className="btn-primary flex items-center gap-2">
          <UserPlus size={18} /> Xodim qo'shish
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Xodimlarni qidirish..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-9" />
        </div>
        <button onClick={() => fetchStaff()} className="btn-primary !py-2">Qidirish</button>
      </div>

      {/* Create/Edit form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Xodimni tahrirlash' : 'Xodim qo\'shish'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">To'liq ism</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefon</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Parol</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder={editingId ? 'O\'zgartirmaslik uchun bo\'sh qoldiring' : 'Talab qilinadi'} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Lokatsiya</label>
                <select value={form.locationId} onChange={(e) => setForm({ ...form, locationId: e.target.value })} className="input-field" required>
                  <option value="">Lokatsiya tanlang</option>
                  {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Bekor qilish</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">{submitting ? 'Saqlanmoqda...' : editingId ? 'Yangilash' : 'Saqlash'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff table */}
      <div className="card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">To'liq ism</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Telefon</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Email</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Lokatsiya</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Oxirgi kirish</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {staff.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">{s.name?.[0]}</div>
                      <span className="font-medium text-gray-900">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.phone}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.email || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.location?.name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{s.lastLogin ? format(new Date(s.lastLogin), 'MMM d, yyyy') : 'Hech qachon'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditForm(s)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(s.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={fetchStaff} />
    </div>
  );
};

export default AdminStaff;
