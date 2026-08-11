import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Receipt, ScrollText, User, Calendar, Wallet, TrendingUp, BadgeCheck, ChevronRight, Sparkles, BadgePercent } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { getProfile } from '../../api/auth';
import { getKaryawanByUserId } from '../../api/karyawan';
import { getSlipGajiByKaryawan } from '../../api/slipGaji';
import { getDetailPph21 } from '../../api/detailPph21';
import { getBuktiPotong } from '../../api/laporan';
import { formatCurrency, getMonthName } from '../../utils/formatters';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const shortcuts = [
  { id: 'slip-gaji', icon: FileText, label: 'Slip Gaji Saya', desc: 'Lihat riwayat slip gaji', path: '/employee/slip-gaji', gradient: 'from-indigo-500 to-blue-600', shadow: 'shadow-indigo-500/20' },
  { id: 'detail-pph21', icon: Receipt, label: 'Detail PPh 21 Saya', desc: 'Rincian PPh 21 tahunan', path: '/employee/detail-pph21', gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
  { id: 'bukti-potong', icon: ScrollText, label: 'Bukti Potong Saya', desc: 'Download 1721-A1', path: '/employee/bukti-potong', gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
  { id: 'profile', icon: User, label: 'Profil Saya', desc: 'Informasi akun', path: '/employee/profile', gradient: 'from-orange-500 to-amber-600', shadow: 'shadow-orange-500/20' },
];

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5 flex-1">
          <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-7 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
        <div className="w-11 h-11 rounded-xl bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );
}

function SkeletonShortcut() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-28 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function EmployeeDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [karyawanData, setKaryawanData] = useState(null);
  const [slipGaji, setSlipGaji] = useState([]);
  const [latestPph21, setLatestPph21] = useState(null);
  const [buktiPotongStatus, setBuktiPotongStatus] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const profileRes = await getProfile();
      setProfile(profileRes?.data || null);

      let karyawanId = profileRes?.data?.karyawanId || user?.karyawanId;
      let data = null;

      if (karyawanId) {
        data = { karyawanIdRes: karyawanId };
      } else {
        try {
          const res = await getKaryawanByUserId(profileRes?.data?.userId);
          data = res?.data || null;
          if (data) karyawanId = data.karyawanIdRes;
        } catch {}
      }

      if (data) {
        setKaryawanData(data);
        try {
          const slipRes = await getSlipGajiByKaryawan(data.karyawanIdRes);
          const slips = slipRes?.data || [];
          setSlipGaji(slips);

          if (slips.length > 0) {
            const sorted = [...slips].sort((a, b) => {
              const aKey = (a.tahunRes || 0) * 100 + (a.bulanRes || 0);
              const bKey = (b.tahunRes || 0) * 100 + (b.bulanRes || 0);
              return bKey - aKey;
            });

            const newest = sorted[0];
            const newestId = newest.slipGajiIdRes ?? newest.slipGajiId;
            try {
              const detailRes = await getDetailPph21(newestId);
              const details = detailRes?.data || [];
              if (details.length > 0) setLatestPph21(details[0]);
            } catch {}

            const latestYear = sorted[0]?.tahunRes || new Date().getFullYear();
            try {
              const bpRes = await getBuktiPotong(data.karyawanIdRes, latestYear);
              setBuktiPotongStatus(bpRes?.data ? 'Tersedia' : 'Belum Tersedia');
            } catch { setBuktiPotongStatus('Belum Tersedia'); }
          }
        } catch {}
      }
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return; }
    } finally { setLoading(false); }
  }, [user, logout, navigate]);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const nama = karyawanData?.namaRes || user?.username || 'Karyawan';
  const email = profile?.email || user?.email || '-';
  const nip = karyawanData?.nipRes || '-';
  const totalSlip = slipGaji.length;

  const latestSlip = slipGaji.length > 0
    ? slipGaji.reduce((a, b) => {
        const aKey = (a.tahunRes || 0) * 100 + (a.bulanRes || 0);
        const bKey = (b.tahunRes || 0) * 100 + (b.bulanRes || 0);
        return aKey > bKey ? a : b;
      })
    : null;

  const latestThp = latestSlip ? (latestSlip.takeHomePayRes || latestSlip.takeHomePay || 0) : 0;

  const initials = nama
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  if (loading) {
    return (
      <div id="page-employee-dashboard" className="space-y-6">
        <div className="bg-gradient-to-br from-indigo-500/10 via-white to-transparent dark:from-indigo-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700" />
            <div className="space-y-2.5 flex-1">
              <div className="h-5 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
              <div className="h-3.5 w-36 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonShortcut key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      id="page-employee-dashboard"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-5"
    >
      <motion.div
        id="employee-dashboard-header"
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-br from-indigo-500/10 via-white to-transparent dark:from-indigo-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-400/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-indigo-400/5 to-transparent rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <span className="text-xl sm:text-2xl font-bold text-white tracking-wide">{initials}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                Halo, {nama}
              </h1>
              <Badge variant="success" dot size="sm">Karyawan</Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {email} {nip !== '-' && <span className="hidden sm:inline mx-1.5 text-gray-300 dark:text-gray-600">|</span>}
              {nip !== '-' && <span className="text-gray-400 dark:text-gray-500">NIP: {nip}</span>}
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Slip Gaji</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{totalSlip}</p>
              {totalSlip > 0 && <p className="text-[11px] text-gray-400 dark:text-gray-500">slip gaji tergenerate</p>}
            </div>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              <FileText size={20} className="text-white" />
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Slip Gaji Terbaru</p>
              {latestSlip ? (
                <>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                    {getMonthName(latestSlip.bulanRes || latestSlip.bulan)} {latestSlip.tahunRes || latestSlip.tahun}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    {formatCurrency(latestSlip.takeHomePayRes)}
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">Belum tersedia</p>
              )}
            </div>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-110 transition-transform">
              <Calendar size={20} className="text-white" />
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Take Home Pay Terakhir</p>
              {latestSlip ? (
                <>
                  <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(latestThp)}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">gaji bersih terakhir</p>
                </>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">Belum tersedia</p>
              )}
            </div>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-110 transition-transform">
              <Wallet size={20} className="text-white" />
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status Bukti Potong</p>
              <p className={`text-lg sm:text-xl font-bold ${buktiPotongStatus === 'Tersedia' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {buktiPotongStatus || 'Memeriksa...'}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                {buktiPotongStatus === 'Tersedia' ? '1721-A1 tersedia' : 'Generate payroll dulu'}
              </p>
            </div>
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${buktiPotongStatus === 'Tersedia' ? 'from-emerald-500 to-teal-600 shadow-emerald-500/20' : 'from-gray-400 to-gray-500 shadow-gray-400/20'} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
              <BadgeCheck size={20} className="text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {shortcuts.map((s) => (
          <button
            key={s.id}
            id={`employee-dashboard-shortcut-${s.id}`}
            onClick={() => navigate(s.path)}
            className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center shadow-md ${s.shadow} group-hover:scale-110 transition-transform shrink-0`}>
                <s.icon size={20} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                  {s.label}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{s.desc}</p>
              </div>
              <ChevronRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          </button>
        ))}
      </motion.div>

      {latestSlip ? (
        <motion.div variants={itemVariants}>
          <Card padding={false}>
            <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl px-5 py-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles size={16} className="text-indigo-500" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Ringkasan Slip Gaji Terbaru</h3>
                </div>
                <button
                  onClick={() => navigate('/employee/slip-gaji')}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1"
                >
                  Lihat Semua <ChevronRight size={12} />
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Slip Gaji ID</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    #{latestSlip.slipGajiIdRes ?? latestSlip.slipGajiId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Periode</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {getMonthName(latestSlip.bulanRes || latestSlip.bulan)} {latestSlip.tahunRes || latestSlip.tahun}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Take Home Pay</p>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(latestSlip.takeHomePayRes)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status Email</p>
                  <Badge variant={latestSlip.statusKirimEmailRes ? 'success' : 'warning'} dot size="sm">
                    {latestSlip.statusKirimEmailRes ? 'Terkirim' : 'Belum Terkirim'}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      ) : null}

      {latestPph21 && (
        <motion.div variants={itemVariants}>
          <Card padding={false}>
            <div className="bg-gradient-to-r from-violet-50/50 to-white dark:from-violet-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl px-5 py-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BadgePercent size={16} className="text-violet-500" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Ringkasan PPh21 Terbaru</h3>
                </div>
                <button
                  onClick={() => navigate('/employee/detail-pph21')}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1"
                >
                  Lihat Detail <ChevronRight size={12} />
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Jenis Perhitungan</p>
                  <Badge variant={latestPph21.jenisPerhitunganRes === 'TER' ? 'indigo' : 'purple'} dot size="sm">
                    {latestPph21.jenisPerhitunganRes || '-'}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Penghasilan Bruto</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(latestPph21.penghasilanBrutoRes)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">PPh 21</p>
                  <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(latestPph21.pph21Res)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Take Home Pay</p>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(latestPph21.takeHomePayRes)}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {!latestSlip && !latestPph21 && (
        <motion.div variants={itemVariants}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 sm:p-10">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <Wallet size={28} className="text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Data Belum Tersedia</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">
                Data payroll Anda akan muncul di sini setelah admin melakukan generate payroll.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
