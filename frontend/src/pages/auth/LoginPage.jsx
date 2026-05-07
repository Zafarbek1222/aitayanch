import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  // Google login handler
  const handleGoogleLogin = async () => {
    try {
      // Get Google auth URL
      const response = await fetch('http://localhost:5000/api/auth/google');
      const { authUrl } = await response.json();
      
      // Redirect to Google OAuth
      window.location.href = authUrl;
    } catch (error) {
      toast.error('Google login failed');
      console.error('Google login error:', error);
    }
  };

  // OneID login handler
  const handleOneIDLogin = async () => {
    try {
      // For now, show a message that OneID is coming soon
      toast.info('OneID authentication will be available soon');
    } catch (error) {
      toast.error('OneID login failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(phone, password);
      toast.success('Xush kelibsiz!');
      const roleRoutes = { user: '/user', staff: '/staff', super_admin: '/admin' };
      navigate(roleRoutes[user.role] || '/user');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Notoʻgʻri maʼlumotlar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-[24px] shadow-sm p-6 sm:p-8 animate-fade-in border border-gray-100">
        
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-600 rounded-[20px] flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">AI Tayanch</h1>
          <p className="text-gray-500 text-sm mt-1.5">Ayollarni qo'llab-quvvatlash platformasi</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button className="flex-1 pb-3 text-sm font-semibold text-primary-600 border-b-2 border-primary-600">
            KIRISH
          </button>
          <button onClick={() => navigate('/onboarding')} className="flex-1 pb-3 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors">
            RO'YXATDAN O'TISH
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Telefon raqami</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998"
              className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none text-gray-900 placeholder:text-gray-400 bg-gray-50/50"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Parol</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parolni kiriting"
                className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none text-gray-900 placeholder:text-gray-400 bg-gray-50/50 pr-12"
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <div className="flex justify-end pt-1">
              <button type="button" className="text-xs font-medium text-primary-600 hover:text-primary-700">
                Parolni unutdingizmi?
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-70 mt-2">
            {loading ? <span className="flex items-center justify-center gap-2"><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Kuting...</span> : 'Tizimga kirish'}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center py-6">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-semibold tracking-wider">YOKI</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* Social Buttons */}
        <div className="space-y-3">
          <button 
            type="button" 
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-4 rounded-xl transition-all active:scale-[0.98]"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Google orqali kirish
          </button>
          <button 
            type="button" 
            onClick={handleOneIDLogin}
            className="w-full flex items-center justify-center gap-3 bg-[#4422A3] hover:bg-[#341682] text-white font-semibold py-3 px-4 rounded-xl transition-all active:scale-[0.98]"
          >
            <Shield size={20} />
            OneID orqali kirish
          </button>
        </div>

              </div>
    </div>
  );
};

export default LoginPage;
