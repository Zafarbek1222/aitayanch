import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, User, Phone, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import { locationAPI } from '../../api/endpoints.js';
import useAuthStore from '../../store/authStore.js';
import toast from 'react-hot-toast';

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const [locations, setLocations] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '', password: '', confirmPassword: '', locationId: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const { data } = await locationAPI.getActiveLocations();
        setLocations(data.data);
      } catch {
        toast.error('Manzillarni yuklab boʻlmadi');
      }
    };
    fetchLocations();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Parollar mos emas');
      return;
    }
    setLoading(true);
    try {
      await register({
        name: formData.name,
        phone: formData.phone,
        password: formData.password,
        locationId: formData.locationId,
      });
      toast.success('Hisob muvaffaqiyatli yaratildi!');
      navigate('/user');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Roʻyxatdan oʻtirish muvaffaqiyatsiz');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: 1, label: 'Manzil', icon: MapPin },
    { num: 2, label: 'Maʼlumotlar', icon: User },
    { num: 3, label: 'Xavfsizlik', icon: Lock },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-primary-50 px-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-200">
            <MapPin size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Boshlash</h1>
          <p className="text-gray-500 mt-2">Muammolarni xabar qilish uchun hisob yarating</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                step >= s.num ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-400'
              }`}>
                {step > s.num ? <CheckCircle size={16} /> : <s.icon size={16} />}
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-8 h-0.5 mx-1 rounded transition-colors ${step > s.num ? 'bg-primary-300' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5">
          {step === 1 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-lg font-semibold text-gray-900">Manzilingizni tanlang</h2>
              <div className="grid gap-3">
                {locations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => { setFormData({ ...formData, locationId: loc.id }); setStep(2); }}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      formData.locationId === loc.id
                        ? 'border-primary-500 bg-primary-50 shadow-md'
                        : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                    }`}
                  >
                    <MapPin size={20} className={formData.locationId === loc.id ? 'text-primary-600' : 'text-gray-400'} />
                    <div>
                      <p className="font-medium text-gray-900">{loc.name}</p>
                      {loc.region && <p className="text-sm text-gray-500">{loc.region}</p>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-lg font-semibold text-gray-900">Maʼlumotlaringiz</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Toʻliq ism</label>
                <div className="relative">
                  <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Toʻliq ismingizni kiriting" className="input-field !pl-11" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefon raqami</label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+99890XXXXXXXX" className="input-field !pl-11" required />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">Orqaga</button>
                <button type="button" onClick={() => setStep(3)} disabled={!formData.name || !formData.phone} className="btn-primary flex-1 disabled:opacity-50">
                  Keyingi <ArrowRight size={16} className="inline ml-1" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-lg font-semibold text-gray-900">Hisobni himoyalang</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Parol</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Kamida 6 ta belgi" className="input-field !pl-11" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Parolni tasdiqlang</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Parolni qayta kiriting" className="input-field !pl-11" required />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1">Orqaga</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
                  {loading ? <span className="flex items-center justify-center gap-2"><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Yaratilmoqda...</span> : 'Hisob yaratish'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Hisobingiz bormi?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Kirish</Link>
        </p>
      </div>
    </div>
  );
};

export default OnboardingPage;
