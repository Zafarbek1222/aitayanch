import { useState, useEffect } from 'react';
import { Tag, Plus, Pencil, Trash2, X, FileText, GripVertical, BarChart3 } from 'lucide-react';
import { categoryAPI } from '../../api/endpoints.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const COLOR_OPTIONS = [
  '#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6',
  '#6366f1', '#8b5cf6', '#ec4899', '#dc2626', '#6b7280',
];

const ICON_OPTIONS = [
  'ShieldAlert', 'AlertTriangle', 'Scale', 'DollarSign', 'Heart',
  'UserX', 'HeartPulse', 'GraduationCap', 'Gavel', 'HelpCircle',
  'Shield', 'FileText', 'Users', 'Home', 'Briefcase',
];

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    nameUz: '',
    description: '',
    icon: 'HelpCircle',
    color: '#6366f1',
    sortOrder: 0,
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await categoryAPI.getAllCategories({ page: 1, limit: 100 });
      setCategories(data.data || []);
    } catch {} finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const { data } = await categoryAPI.getCategoryStats();
      setStats(data.data || []);
    } catch {}
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', nameUz: '', description: '', icon: 'HelpCircle', color: '#6366f1', sortOrder: categories.length + 1 });
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      nameUz: cat.nameUz || '',
      description: cat.description || '',
      icon: cat.icon || 'HelpCircle',
      color: cat.color || '#6366f1',
      sortOrder: cat.sortOrder || 0,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await categoryAPI.updateCategory(editingId, form);
        toast.success('Kategoriya yangilandi');
      } else {
        await categoryAPI.createCategory(form);
        toast.success('Kategoriya yaratildi');
      }
      setShowForm(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Amal bajarilmadi');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu kategoriyani oʻchirishni xohlaysizmi?')) return;
    try {
      await categoryAPI.deleteCategory(id);
      toast.success('Kategoriya oʻchirildi');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oʻchirilmadi');
    }
  };

  const toggleStats = async () => {
    if (showStats) {
      setShowStats(false);
      return;
    }
    await fetchStats();
    setShowStats(true);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kategoriyalar</h1>
          <p className="text-gray-500 mt-1">Murojaatlar kategoriyalarini boshqarish</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleStats} className="btn-secondary flex items-center gap-2">
            <BarChart3 size={18} /> {showStats ? 'Roʻyxat' : 'Statistika'}
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Kategoriya qoʻshish
          </button>
        </div>
      </div>

      {/* Stats View */}
      {showStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((cat) => (
            <div key={cat.id} className="card !p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: cat.color + '20', color: cat.color }}>
                  <Tag size={18} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{cat.name}</p>
                  {cat.nameUz && <p className="text-xs text-gray-500">{cat.nameUz}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-amber-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-amber-600">{cat.pendingIssues || 0}</p>
                  <p className="text-xs text-amber-500">Kutish</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-blue-600">{cat.inProgressIssues || 0}</p>
                  <p className="text-xs text-blue-500">Jarayonda</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-emerald-600">{cat.completedIssues || 0}</p>
                  <p className="text-xs text-emerald-500">Yakunlangan</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-gray-500">
                <span>Jami: {cat.totalIssues || 0}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {!showStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="card !p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: cat.color + '20', color: cat.color }}>
                    <Tag size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{cat.name}</p>
                    {cat.nameUz && <p className="text-sm text-gray-500">{cat.nameUz}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" title="Tahrirlash">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors" title="Oʻchirish">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {cat.description && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{cat.description}</p>
              )}

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2" style={{ borderColor: cat.color, backgroundColor: cat.color + '30' }} />
                  <span className="text-xs text-gray-400">#{cat.sortOrder || 0}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <FileText size={14} />
                  <span>{cat.issueCount || 0} murojaat</span>
                </div>
              </div>
            </div>
          ))}

          {categories.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Tag size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Hech qanday kategoriya mavjud emas</p>
              <button onClick={openCreate} className="btn-primary mt-4">Birinchi kategoriyani qoʻshish</button>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-slide-up max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya qoʻshish'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nomi (inglizcha) *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Violence Against Women" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nomi (oʻzbekcha)</label>
                <input type="text" value={form.nameUz} onChange={(e) => setForm({ ...form, nameUz: e.target.value })} className="input-field" placeholder="Ayollarga nisbatan zoʻravonlik" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tavsif</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-[80px]" placeholder="Kategoriya haqida qisqacha maʼlumot..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rang</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === color ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ikonka</label>
                <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="input-field">
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>{icon}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tartib raqami</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="input-field" min="0" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Bekor qilish</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">{submitting ? 'Saqlanmoqda...' : 'Saqlash'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
