import { useState, useEffect } from 'react';
import { MapPin, Plus, Pencil, Trash2, X } from 'lucide-react';
import { locationAPI } from '../../api/endpoints.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const AdminLocations = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', region: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const { data } = await locationAPI.getAllLocations({ page: 1, limit: 100 });
      setLocations(data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchLocations(); }, []);

  const openCreate = () => { setEditingId(null); setForm({ name: '', region: '' }); setShowForm(true); };
  const openEdit = (l) => { setEditingId(l.id); setForm({ name: l.name, region: l.region || '' }); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await locationAPI.updateLocation(editingId, form);
        toast.success('Manzil yangilandi');
      } else {
        await locationAPI.createLocation(form);
        toast.success('Manzil yaratildi');
      }
      setShowForm(false);
      fetchLocations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Amal bajarilmadi');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu manzilni oʻchirishni xohlaysizmi?')) return;
    try {
      await locationAPI.deleteLocation(id);
      toast.success('Manzil oʻchirildi');
      fetchLocations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oʻchirilmadi');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manzillar</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={18} /> Manzil qoʻshish</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Manzilni tahrirlash' : 'Yangi manzil qoʻshish'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Manzil nomi</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Viloyat (ixtiyoriy)</label>
                <input type="text" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="input-field" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Bekor qilish</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">{submitting ? 'Saqlanmoqda...' : 'Saqlash'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((loc) => (
          <div key={loc.id} className="card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                <MapPin size={18} className="text-indigo-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{loc.name}</p>
                {loc.region && <p className="text-sm text-gray-500">{loc.region}</p>}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => openEdit(loc)} className="text-blue-600 hover:text-blue-700">Tahrirlash</button>
              <button onClick={() => handleDelete(loc.id)} className="text-red-600 hover:text-red-700">Oʻchirish</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminLocations;
