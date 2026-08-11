import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, ArrowLeft, Check, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import PaySlipIllustration from '../components/ui/PaySlipIllustration';
import toast from 'react-hot-toast';

function PasswordStrength({ password }) {
  const checks = [
    { label: 'Minimal 8 karakter', check: password.length >= 8 },
    { label: 'Ada huruf besar', check: /[A-Z]/.test(password) },
    { label: 'Ada huruf kecil', check: /[a-z]/.test(password) },
    { label: 'Ada angka', check: /\d/.test(password) },
    { label: 'Ada karakter khusus', check: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];

  return (
    <div className="space-y-1.5 mt-2">
      {checks.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          {item.check ? <Check size={12} className="text-emerald-500" /> : <X size={12} className="text-gray-400" />}
          <span className={item.check ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '',
  });

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (!form.username || !form.email) {
      toast.error('Username dan email wajib diisi');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      toast.error('Email tidak valid');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!form.password || form.password.length < 8) {
      toast.error('Password minimal 8 karakter');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Password tidak cocok');
      return;
    }
    setLoading(true);
    try {
      await register({ username: form.username, email: form.email, password: form.password });
      toast.success('Pendaftaran berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.data?.message || 'Pendaftaran gagal';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-950 via-blue-900 to-purple-950 items-center justify-center p-8">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 -left-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-400 to-blue-400 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-8 shadow-2xl shadow-indigo-500/30">
            PP
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Bergabung dengan PaySlip Pro</h2>
          <p className="text-indigo-200/80 text-lg mb-10 max-w-sm mx-auto">
            Daftar sekarang dan kelola payroll perusahaan dengan lebih efisien.
          </p>
          <PaySlipIllustration variant="slip-gaji" className="scale-90" />
          <div className="flex items-center justify-center gap-6 mt-8">
            {['Mudah', 'Cepat', 'Aman'].map((label) => (
              <div key={label} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-white/80 text-sm">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/30 p-8 relative">
            <button
              onClick={() => navigate('/')}
              className="absolute top-4 left-4 w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-all"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="text-center mb-8">
              <div className="lg:hidden w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-indigo-500/20">
                PP
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Buat Akun Baru</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Daftar untuk mulai menggunakan PaySlip Pro</p>
            </div>

            <div className="flex items-center gap-2 mb-6">
              <div className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
              <div className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Username</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" value={form.username} onChange={(e) => updateField('username', e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Masukkan username" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Email</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Masukkan email" />
                    </div>
                  </div>
                  <Button type="button" variant="gradient" size="lg" className="w-full" onClick={handleNext}>Lanjutkan <UserPlus size={16} /></Button>
                </motion.div>
              )}
              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => updateField('password', e.target.value)} className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Buat password" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <PasswordStrength password={form.password} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Konfirmasi Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="password" value={form.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Ulangi password" />
                    </div>
                    {form.confirmPassword && form.password !== form.confirmPassword && (
                      <p className="text-xs text-red-500">Password tidak cocok</p>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft size={16} /> Kembali</Button>
                    <Button variant="gradient" className="flex-1" onClick={handleSubmit} loading={loading}>Daftar <UserPlus size={16} /></Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sudah punya akun?{' '}
                <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline inline-flex items-center gap-0.5">
                  Masuk <ChevronRight size={14} />
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
