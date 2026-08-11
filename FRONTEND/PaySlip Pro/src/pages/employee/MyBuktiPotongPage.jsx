import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download, ScrollText, Search, Calendar, FileText, BadgePercent,
  ShieldCheck, Wallet, TrendingUp, Building, User, Receipt, Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { getProfile } from '../../api/auth';
import { getKaryawanByUserId } from '../../api/karyawan';
import { getBuktiPotong, downloadBuktiPotongPdf } from '../../api/laporan';
import { formatCurrency, formatDate } from '../../utils/formatters';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const statusConfig = {
  NIHIL: { variant: 'success', label: 'Nihil' },
  'KURANG BAYAR': { variant: 'danger', label: 'Kurang Bayar' },
  'LEBIH BAYAR': { variant: 'info', label: 'Lebih Bayar' },
};

function getStatusBadge(status) {
  const s = statusConfig[status];
  return s || { variant: 'default', label: status || '-' };
}

function DetailRow({ label, value, highlight }) {
  const colorClass = !highlight
    ? 'text-gray-900 dark:text-white'
    : highlight === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : highlight === 'blue'
        ? 'text-blue-600 dark:text-blue-400'
        : highlight === 'red'
          ? 'text-red-600 dark:text-red-400'
          : highlight === 'emerald'
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-gray-900 dark:text-white';
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
      <span className={`text-sm font-semibold text-right ml-4 ${colorClass}`}>{value}</span>
    </div>
  );
}

const statCardConfig = [
  {
    id: 'bruto',
    label: 'Penghasilan Bruto Setahun',
    field: 'penghasilanBrutoSetahun',
    gradient: 'from-amber-500 to-orange-600',
    shadow: 'shadow-amber-500/20',
    icon: TrendingUp,
    highlight: 'amber',
  },
  {
    id: 'neto',
    label: 'Penghasilan Neto Setahun',
    field: 'penghasilanNetoSetahun',
    gradient: 'from-blue-500 to-cyan-600',
    shadow: 'shadow-blue-500/20',
    icon: FileText,
    highlight: 'blue',
  },
  {
    id: 'pkp',
    label: 'PKP',
    field: 'pkp',
    gradient: 'from-violet-500 to-purple-600',
    shadow: 'shadow-violet-500/20',
    icon: ShieldCheck,
  },
  {
    id: 'pph21',
    label: 'PPh 21 Telah Dipotong',
    field: 'pph21TelahDipotong',
    gradient: 'from-red-500 to-rose-600',
    shadow: 'shadow-red-500/20',
    icon: BadgePercent,
    isRed: true,
  },
  {
    id: 'status',
    label: 'Status Pajak',
    field: 'statusPajak',
    gradient: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/20',
    icon: ScrollText,
    isStatus: true,
  },
];

function SkeletonBlock() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="bg-gradient-to-br from-indigo-500/10 via-white to-transparent dark:from-indigo-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-5 w-52 bg-gray-200 dark:bg-gray-700 rounded" />
            <div className="h-3.5 w-64 bg-gray-200 dark:bg-gray-700 rounded" />
            <div className="h-3 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
        <div className="flex gap-3">
          <div className="h-10 w-28 bg-gray-200 dark:bg-gray-700 rounded-lg" />
          <div className="h-10 w-24 bg-gray-200 dark:bg-gray-700 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
                <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
              </div>
              <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="h-12 bg-gray-100 dark:bg-gray-700" />
        <div className="p-5 space-y-4">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-8 w-full bg-gray-100 dark:bg-gray-700 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MyBuktiPotongPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [karyawanProfile, setKaryawanProfile] = useState(null);
  const [tahunPajak, setTahunPajak] = useState(new Date().getFullYear());
  const [buktiPotong, setBuktiPotong] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingBuktiPotong, setLoadingBuktiPotong] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchInitial = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const profileRes = await getProfile();
      const profileData = profileRes?.data;
      setProfile(profileData);

      if (profileData?.role !== 'KARYAWAN') {
        setErrorMessage('Akses ditolak. Halaman ini hanya untuk karyawan.');
        setLoading(false);
        return;
      }

      let karyawanId = profileData?.karyawanId || user?.karyawanId;
      let karyawanData = null;

      if (karyawanId) {
        karyawanData = { karyawanIdRes: karyawanId };
      } else {
        try {
          const res = await getKaryawanByUserId(profileData?.userId);
          karyawanData = res?.data || null;
          if (karyawanData) karyawanId = karyawanData.karyawanIdRes;
        } catch {}
      }

      if (karyawanData) {
        setKaryawanProfile(karyawanData);
      } else {
        setErrorMessage('Profil karyawan belum terhubung dengan akun ini.');
      }
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return; }
      const msg = err.response?.data?.message || 'Gagal memuat data';
      setErrorMessage(msg);
      toast.error(msg);
    } finally { setLoading(false); }
  }, [user, logout, navigate]);

  useEffect(() => { fetchInitial(); }, [fetchInitial]);

  const fetchBuktiPotong = useCallback(async () => {
    if (!karyawanProfile || !tahunPajak) return;
    if (tahunPajak < 2000) { toast.error('Tahun pajak minimal 2000'); return; }
    setLoadingBuktiPotong(true);
    setBuktiPotong(null);
    setErrorMessage('');
    try {
      const res = await getBuktiPotong(karyawanProfile.karyawanIdRes, tahunPajak);
      if (res?.data) {
        setBuktiPotong(res.data);
      } else {
        setBuktiPotong(null);
        setErrorMessage(res?.message || 'Data tidak ditemukan');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memuat bukti potong';
      if (msg.includes('tidak ditemukan') || msg.includes('belum tersedia')) {
        setBuktiPotong(null);
        setErrorMessage(msg);
      } else {
        toast.error(msg);
      }
    } finally { setLoadingBuktiPotong(false); }
  }, [karyawanProfile, tahunPajak]);

  useEffect(() => {
    if (karyawanProfile && !errorMessage.includes('terhubung')) {
      fetchBuktiPotong();
    }
  }, [karyawanProfile]);

  const handleShow = () => {
    if (!tahunPajak || tahunPajak < 2000) {
      toast.error('Tahun pajak minimal 2000');
      return;
    }
    fetchBuktiPotong();
  };

  const handleDownload = async () => {
    if (!karyawanProfile || !buktiPotong) return;
    setDownloading(true);
    try {
      const res = await downloadBuktiPotongPdf(karyawanProfile.karyawanIdRes, tahunPajak);
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bukti-potong-1721-a1-${karyawanProfile.karyawanIdRes}-${tahunPajak}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF berhasil diunduh');
    } catch {
      toast.error('Gagal download bukti potong');
    } finally { setDownloading(false); }
  };

  const initials = karyawanProfile?.namaRes
    ? karyawanProfile.namaRes.split(' ').map((w) => w.charAt(0)).join('').toUpperCase().slice(0, 2)
    : 'BP';

  const identityFields = useMemo(() => {
    if (!buktiPotong) return [];
    return [
      { label: 'Tahun Pajak', value: buktiPotong.tahunPajak },
      { label: 'Nama Perusahaan', value: buktiPotong.namaPerusahaan, icon: Building },
      { label: 'NPWP Perusahaan', value: buktiPotong.npwpPerusahaan || '-' },
      { label: 'Karyawan ID', value: buktiPotong.karyawanId },
      { label: 'Nama Karyawan', value: buktiPotong.namaKaryawan },
      { label: 'NIP', value: buktiPotong.nip || '-' },
      { label: 'NPWP Karyawan', value: buktiPotong.npwpKaryawan || '-' },
      {
        label: 'Status PTKP',
        value: <Badge variant="info" dot size="sm">{buktiPotong.statusPtkp || '-'}</Badge>,
      },
      { label: 'Jabatan', value: buktiPotong.jabatan || '-' },
      { label: 'Tanggal Cetak', value: formatDate(buktiPotong.tanggalCetak) },
    ];
  }, [buktiPotong]);

  const incomeFields = useMemo(() => {
    if (!buktiPotong) return [];
    return [
      { label: 'Penghasilan Bruto Setahun', value: formatCurrency(buktiPotong.penghasilanBrutoSetahun), highlight: 'amber' },
      { label: 'Biaya Jabatan', value: formatCurrency(buktiPotong.biayaJabatan) },
      { label: 'Iuran Pensiun / BPJS Pengurang', value: formatCurrency(buktiPotong.iuranPensiunBpjsPengurang) },
      { label: 'Total Pengurang', value: formatCurrency(buktiPotong.totalPengurang) },
      { label: 'Penghasilan Neto Setahun', value: formatCurrency(buktiPotong.penghasilanNetoSetahun), highlight: 'blue' },
    ];
  }, [buktiPotong]);

  const taxFields = useMemo(() => {
    if (!buktiPotong) return [];
    const s = getStatusBadge(buktiPotong.statusPajak);
    return [
      { label: 'PTKP', value: formatCurrency(buktiPotong.ptkp) },
      { label: 'PKP', value: formatCurrency(buktiPotong.pkp) },
      {
        label: 'PPh 21 Terutang Setahun',
        value: formatCurrency(buktiPotong.pph21TerutangSetahun),
        highlight: Number(buktiPotong.pph21TerutangSetahun) > 0 ? 'red' : null,
      },
      {
        label: 'PPh 21 Telah Dipotong',
        value: formatCurrency(buktiPotong.pph21TelahDipotong),
        highlight: Number(buktiPotong.pph21TelahDipotong) > 0 ? 'red' : null,
      },
      {
        label: 'Status Pajak',
        value: <Badge variant={s.variant} dot size="sm">{s.label}</Badge>,
      },
    ];
  }, [buktiPotong]);

  if (loading) {
    return (
      <div id="page-my-bukti-potong" className="min-w-0">
        <SkeletonBlock />
      </div>
    );
  }

  return (
    <motion.div
      id="page-my-bukti-potong"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-w-0 space-y-5"
    >
      <motion.div
        id="my-bukti-potong-header"
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-br from-indigo-500/10 via-white to-transparent dark:from-indigo-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6"
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-indigo-400/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-indigo-400/5 to-transparent rounded-full translate-y-1/2 -translate-x-1/3 pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          {karyawanProfile ? (
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
              <span className="text-xl sm:text-2xl font-bold text-white tracking-wide">{initials}</span>
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/30 to-blue-600/30 flex items-center justify-center shrink-0">
              <ScrollText size={24} className="text-indigo-400" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Bukti Potong 1721-A1</h1>
              <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                Tahunan
              </span>
              <Badge variant="success" dot size="sm">Karyawan</Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ringkasan pajak tahunan dan bukti potong untuk kebutuhan pelaporan pajak pribadi Anda.
            </p>
            {karyawanProfile && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1.5 text-[11px] text-gray-400 dark:text-gray-500">
                {karyawanProfile.nipRes && <span>NIP: {karyawanProfile.nipRes}</span>}
                {karyawanProfile.nipRes && karyawanProfile.jabatanRes && <span className="text-gray-300 dark:text-gray-600">|</span>}
                {karyawanProfile.jabatanRes && <span>{karyawanProfile.jabatanRes}</span>}
                {(karyawanProfile.nipRes || karyawanProfile.jabatanRes) && <span className="text-gray-300 dark:text-gray-600">|</span>}
                <span>{profile?.email || user?.email || '-'}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card padding={false}>
          <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
            <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex items-center gap-2">
              <Calendar size={14} className="text-indigo-500 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Periode Pajak</h3>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="my-bukti-potong-year-input" className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  Tahun
                </label>
                <input
                  id="my-bukti-potong-year-input"
                  type="number"
                  value={tahunPajak}
                  onChange={(e) => setTahunPajak(Number(e.target.value))}
                  min="2000"
                  max="2099"
                  className="w-24 sm:w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                />
              </div>
              <Button
                id="my-bukti-potong-show-button"
                variant="primary"
                size="sm"
                onClick={handleShow}
                loading={loadingBuktiPotong}
                disabled={!tahunPajak || tahunPajak < 2000}
              >
                <Search size={14} /> Tampilkan
              </Button>
              <Button
                id="my-bukti-potong-download-button"
                variant="outline"
                size="sm"
                onClick={handleDownload}
                loading={downloading}
                disabled={!buktiPotong || downloading}
              >
                <Download size={14} /> Download PDF
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {!errorMessage && loadingBuktiPotong && (
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
                <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0" />
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {errorMessage && !loadingBuktiPotong && !buktiPotong && (
        <motion.div id="my-bukti-potong-empty-state" variants={itemVariants}>
          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 sm:p-10">
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-amber-400/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-gradient-to-tr from-amber-400/5 to-transparent rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none" />

            <div className="relative flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-amber-800/20 flex items-center justify-center mb-5 shadow-inner">
                <ScrollText size={32} className="text-amber-400 dark:text-amber-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1.5">Data Tidak Tersedia</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-md mb-6">
                {errorMessage.includes('terhubung')
                  ? 'Profil karyawan Anda belum terhubung dengan akun ini. Silakan hubungi admin.'
                  : errorMessage.includes('tidak ditemukan') || errorMessage.includes('belum tersedia')
                    ? `Bukti potong untuk tahun pajak ${tahunPajak} belum tersedia. Generate payroll terlebih dahulu.`
                    : errorMessage}
              </p>
              {!errorMessage.includes('terhubung') && (
                <Button variant="primary" size="sm" onClick={handleShow} loading={loadingBuktiPotong}>
                  <Search size={14} /> Coba Lagi
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {buktiPotong && (
        <>
          <motion.div
            id="my-bukti-potong-tax-summary"
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            {statCardConfig.map((cfg) => {
              const rawValue = buktiPotong[cfg.field];
              const s = cfg.isStatus ? getStatusBadge(rawValue) : null;
              const displayValue = cfg.isStatus
                ? <Badge variant={s.variant} dot size="md">{s.label}</Badge>
                : formatCurrency(rawValue);
              const isPositive = cfg.isRed && Number(rawValue) > 0;
              return (
                <div
                  key={cfg.id}
                  id={`my-bukti-potong-${cfg.id}-card`}
                  className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate mb-1">
                        {cfg.label}
                      </p>
                      <div className={`${cfg.isStatus ? '' : 'text-lg sm:text-xl lg:text-2xl font-bold truncate'} ${isPositive ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                        {displayValue}
                      </div>
                    </div>
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cfg.gradient} flex items-center justify-center shadow-md ${cfg.shadow} group-hover:scale-110 transition-transform shrink-0`}>
                      <cfg.icon size={18} className="text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card padding={false}>
              <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
                <div className="px-5 py-3.5 flex items-center gap-2">
                  <Receipt size={14} className="text-indigo-500 dark:text-indigo-400" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Detail Perhitungan Pajak Tahun {buktiPotong.tahunPajak}
                  </h3>
                </div>
              </div>

              <div id="my-bukti-potong-identity-section" className="p-5 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <div className="flex items-center gap-1.5 mb-3.5">
                  <User size={13} className="text-indigo-500 dark:text-indigo-400" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Identitas
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1">
                  {identityFields.map((f) => (
                    <div key={f.label} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 lg:border-0">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{f.label}</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white text-right ml-4">{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div id="my-bukti-potong-income-section" className="p-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-800/40">
                <div className="flex items-center gap-1.5 mb-3.5">
                  <TrendingUp size={13} className="text-indigo-500 dark:text-indigo-400" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Penghasilan dan Pengurang
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                  {incomeFields.map((f) => (
                    <DetailRow key={f.label} label={f.label} value={f.value} highlight={f.highlight} />
                  ))}
                </div>
              </div>

              <div id="my-bukti-potong-tax-section" className="p-5 bg-white dark:bg-gray-800">
                <div className="flex items-center gap-1.5 mb-3.5">
                  <BadgePercent size={13} className="text-indigo-500 dark:text-indigo-400" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Pajak
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                  {taxFields.map((f) => (
                    <DetailRow key={f.label} label={f.label} value={f.value} highlight={f.highlight} />
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
