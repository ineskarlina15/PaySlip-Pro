import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, Eye, Search, RefreshCw, FileText, Wallet, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { getProfile } from '../../api/auth';
import { getKaryawanByUserId } from '../../api/karyawan';
import { getSlipGajiByKaryawan, getSlipGajiById, downloadSlipGajiPdf } from '../../api/slipGaji';
import { getMonthName, formatCurrency, formatDate } from '../../utils/formatters';

const metodeBadge = {
  GROSS: { variant: 'info', label: 'Gross' },
  NET: { variant: 'success', label: 'Net' },
  GROSS_UP: { variant: 'purple', label: 'Gross Up' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function StatCard({ icon, label, value, color }) {
  return (
    <motion.div variants={itemVariants} className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-5 relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-br ${color} opacity-[0.06] rounded-bl-full`} />
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

const detailSections = [
  {
    title: 'Identitas Karyawan',
    fields: [
      { key: 'namaKaryawanRes', label: 'Nama' },
      { key: 'nipRes', label: 'NIP' },
      { key: 'periode', label: 'Periode', render: (v, row) => {
        const bulan = row.bulanRes || row.bulan;
        const tahun = row.tahunRes || row.tahun;
        return bulan && tahun ? `${getMonthName(bulan)} ${tahun}` : '-';
      }},
    ],
  },
  {
    title: 'Pendapatan',
    fields: [
      { key: 'gajiPokokRes', label: 'Gaji Pokok', format: true },
      { key: 'tunjanganJabatanRes', label: 'Tunjangan Jabatan', format: true },
      { key: 'bonusRes', label: 'Bonus', format: true },
      { key: 'grossUpTambahanRes', label: 'Tunjangan Pajak / Gross Up', format: true },
    ],
  },
  {
    title: 'Komponen Perusahaan',
    fields: [
      { key: 'jkkPerusahaanRes', label: 'JKK Perusahaan', format: true },
      { key: 'jkmPerusahaanRes', label: 'JKM Perusahaan', format: true },
      { key: 'jpkPerusahaanRes', label: 'JPK Perusahaan', format: true },
    ],
  },
  {
    title: 'Potongan',
    fields: [
      { key: 'jhtKaryawanRes', label: 'JHT Karyawan', format: true },
      { key: 'jpKaryawanRes', label: 'JP Karyawan', format: true },
      { key: 'iuranPensiunRes', label: 'Iuran Pensiun', format: true },
      { key: 'pph21Res', label: 'PPh 21', format: true, red: true },
    ],
  },
  {
    title: 'Ringkasan',
    fields: [
      { key: 'gajiBrutoRes', label: 'Penghasilan Bruto', format: true },
      { key: 'pengurangPajakRes', label: 'Pengurang Pajak', format: true },
      { key: 'penghasilanNetoRes', label: 'Penghasilan Neto', format: true },
      { key: 'metodePph21Res', label: 'Metode PPh 21', render: (v) => {
        const b = metodeBadge[v] || { variant: 'default', label: v || '-' };
        return <Badge variant={b.variant} size="sm">{b.label}</Badge>;
      }},
      { key: 'skemaPph21Res', label: 'Skema PPh 21' },
      { key: 'kategoriTerRes', label: 'Kategori TER' },
      { key: 'tarifPph21Res', label: 'Tarif PPh 21', render: (v, row) => {
        const skema = row.skemaPph21Res || row.skemaPph21;
        const tarif = v ?? row.tarifPph21;
        if (skema === 'PROGRESIF' || tarif === 0) return <span className="text-purple-600 dark:text-purple-400 font-medium">Progresif Pasal 17</span>;
        return tarif != null ? `${tarif}%` : '-';
      }},
    ],
  },
];

export default function MySlipGajiPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [karyawanId, setKaryawanId] = useState(null);
  const [slipGajiList, setSlipGajiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [selectedSlipGaji, setSelectedSlipGaji] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const getKaryawanId = useCallback(async () => {
    try {
      const profileRes = await getProfile();
      const profileData = profileRes?.data;
      setProfile(profileData);
      if (profileData?.role !== 'KARYAWAN') {
        setErrorMessage('Akses ditolak. Halaman ini hanya untuk karyawan.');
        return null;
      }
      if (profileData?.karyawanId || user?.karyawanId) {
        return profileData?.karyawanId || user?.karyawanId;
      }
      const userId = profileData?.userId || user?.userId || user?.id;
      if (!userId) return null;
      try {
        const res = await getKaryawanByUserId(userId);
        const item = res?.data;
        if (item) return item.karyawanIdRes;
      } catch {}
      return null;
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return null; }
      throw err;
    }
  }, [user, logout, navigate]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const id = await getKaryawanId();
      if (!id) {
        setErrorMessage('Profil karyawan belum terhubung dengan akun ini. Hubungi admin.');
        setLoading(false);
        return;
      }
      setKaryawanId(id);
      const slipRes = await getSlipGajiByKaryawan(id);
      const items = (slipRes?.data || []).sort((a, b) => {
        const aVal = (a.tahunRes || a.tahun || 0) * 100 + (a.bulanRes || a.bulan || 0);
        const bVal = (b.tahunRes || b.tahun || 0) * 100 + (b.bulanRes || b.bulan || 0);
        return bVal - aVal;
      });
      setSlipGajiList(items);
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return; }
      if (err.response?.status === 403) {
        setErrorMessage('Anda hanya dapat mengakses slip gaji milik Anda sendiri.');
      } else {
        setErrorMessage(err.response?.data?.message || 'Gagal memuat data slip gaji');
        toast.error(err.response?.data?.message || 'Gagal memuat data');
      }
    } finally { setLoading(false); }
  }, [getKaryawanId, logout, navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleRefresh = async () => {
    if (!karyawanId) return;
    setRefreshing(true);
    try {
      const slipRes = await getSlipGajiByKaryawan(karyawanId);
      const items = (slipRes?.data || []).sort((a, b) => {
        const aVal = (a.tahunRes || a.tahun || 0) * 100 + (a.bulanRes || a.bulan || 0);
        const bVal = (b.tahunRes || b.tahun || 0) * 100 + (b.bulanRes || b.bulan || 0);
        return bVal - aVal;
      });
      setSlipGajiList(items);
      toast.success('Data diperbarui');
    } catch { toast.error('Gagal memperbarui data'); }
    finally { setRefreshing(false); }
  };

  const availableYears = useMemo(() => {
    const years = [...new Set(slipGajiList.map((s) => s.tahunRes || s.tahun).filter(Boolean))];
    return years.sort((a, b) => b - a);
  }, [slipGajiList]);

  const filteredList = useMemo(() => {
    let result = [...slipGajiList];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((item) => {
        const bulan = getMonthName(item.bulanRes || item.bulan).toLowerCase();
        const tahun = String(item.tahunRes || item.tahun || '');
        const metode = (item.metodePph21Res || '').toLowerCase();
        return bulan.includes(q) || tahun.includes(q) || metode.includes(q);
      });
    }
    if (yearFilter) result = result.filter((item) => String(item.tahunRes || item.tahun) === yearFilter);
    if (emailFilter) {
      const isTerkirim = emailFilter === 'terkirim';
      result = result.filter((item) => Boolean(item.statusKirimEmailRes || item.statusKirimEmail) === isTerkirim);
    }
    return result.map((item, i) => ({ ...item, _no: i + 1 }));
  }, [slipGajiList, search, yearFilter, emailFilter]);

  const stats = useMemo(() => {
    const total = slipGajiList.length;
    const terbaru = slipGajiList.reduce((a, b) => {
      if (!a) return b;
      const aKey = (a.tahunRes || a.tahun || 0) * 100 + (a.bulanRes || a.bulan || 0);
      const bKey = (b.tahunRes || b.tahun || 0) * 100 + (b.bulanRes || b.bulan || 0);
      return aKey > bKey ? a : b;
    }, null);
    const latestThp = terbaru ? (terbaru.takeHomePayRes || terbaru.takeHomePay || 0) : 0;
    return { total, terbaruStr: terbaru ? `${getMonthName(terbaru.bulanRes || terbaru.bulan)} ${terbaru.tahunRes || terbaru.tahun}` : '-', latestThp };
  }, [slipGajiList]);

  const handleDetail = async (row) => {
    const id = row.slipGajiIdRes ?? row.slipGajiId;
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedSlipGaji(null);
    try {
      const res = await getSlipGajiById(id);
      setSelectedSlipGaji(res?.data || row);
    } catch {
      toast.error('Gagal memuat detail slip gaji');
      setDetailModalOpen(false);
    } finally { setDetailLoading(false); }
  };

  const handleDownload = async (row) => {
    const id = row.slipGajiIdRes ?? row.slipGajiId;
    setDownloadingId(id);
    try {
      const blob = await downloadSlipGajiPdf(id);
      const nama = (row.namaKaryawanRes || 'karyawan').replace(/\s+/g, '-').toLowerCase();
      const bulan = getMonthName(row.bulanRes || row.bulan).toLowerCase();
      const tahun = row.tahunRes || row.tahun || '';
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `slip-gaji-${nama}-${bulan}-${tahun}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF berhasil diunduh');
    } catch { toast.error('Gagal download PDF'); }
    finally { setDownloadingId(null); }
  };

  const val = (obj, key) => {
    if (obj == null) return undefined;
    const v = obj[key];
    if (v != null) return v;
    const fb = key.replace(/Res$/, '');
    if (fb !== key) return obj[fb];
    return undefined;
  };

  const fieldValue = (field, row) => {
    let value = val(row, field.key);
    if (field.key === 'periode') return field.render ? field.render(value, row) : '-';
    if (value == null || value === '') return '-';
    if (field.render) return field.render(value, row);
    if (field.format) return formatCurrency(value);
    return value;
  };

  const columns = [
    { key: 'slipGajiIdRes', label: 'ID', sortable: true, render: (v, row) => val(row, 'slipGajiIdRes') },
    { key: '_no', label: 'No' },
    { key: 'periode', label: 'Periode', render: (_, row) => {
      const bulan = getMonthName(row.bulanRes || row.bulan);
      const tahun = row.tahunRes || row.tahun;
      return <span className="font-medium text-gray-900 dark:text-white">{bulan} {tahun}</span>;
    }},
    { key: 'gajiPokokRes', label: 'Gaji Pokok', render: (v, row) => formatCurrency(val(row, 'gajiPokokRes')) },
    { key: 'gajiBrutoRes', label: 'Penghasilan Bruto', render: (v, row) => formatCurrency(val(row, 'gajiBrutoRes')) },
    { key: 'pph21Res', label: 'PPh 21', render: (v, row) => (
      <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(val(row, 'pph21Res'))}</span>
    )},
    { key: 'takeHomePayRes', label: 'THP', render: (v, row) => (
      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(val(row, 'takeHomePayRes'))}</span>
    )},
    { key: 'statusKirimEmailRes', label: 'Status Email', render: (v, row) => {
      const s = val(row, 'statusKirimEmailRes');
      return <Badge variant={s ? 'success' : 'warning'} dot size="sm">{s ? 'Terkirim' : 'Belum'}</Badge>;
    }},
    { key: 'createdAtRes', label: 'Tanggal Generate', render: (v, row) => formatDate(val(row, 'createdAtRes')) },
    { key: 'actions', label: 'Aksi', render: (_, row) => {
      const id = val(row, 'slipGajiIdRes');
      const isDl = downloadingId === id;
      return (
        <div className="flex items-center gap-1.5">
          <button onClick={() => handleDetail(row)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors" title="Detail">
            <Eye size={14} />
          </button>
          <button onClick={() => handleDownload(row)} disabled={isDl} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-emerald-500 transition-colors disabled:opacity-40" title="Download PDF">
            {isDl ? <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> : <Download size={14} />}
          </button>
        </div>
      );
    }},
  ];

  if (loading && slipGajiList.length === 0) {
    return (
      <div className="min-w-0 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <div className="skeleton h-4 w-24 rounded mb-3" />
              <div className="skeleton h-7 w-32 rounded" />
            </div>
          ))}
        </div>
        <Card padding={false}>
          <Table columns={columns} data={[]} loading compact fit />
        </Card>
      </div>
    );
  }

  if (errorMessage && slipGajiList.length === 0 && !loading) {
    return (
      <div className="min-w-0 space-y-6">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          <motion.div variants={itemVariants} className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 sm:p-5">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Slip Gaji Saya</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Lihat riwayat slip gaji bulanan, rincian pendapatan dan potongan, serta unduh dokumen slip gaji resmi.</p>
          </motion.div>
          <motion.div variants={itemVariants} className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 text-center">
            <FileText size={40} className="mx-auto mb-3 text-amber-400" />
            <p className="text-sm font-medium text-amber-800 dark:text-amber-400">{errorMessage}</p>
            <Button variant="outline" size="sm" onClick={fetchData} className="mt-4">
              <RefreshCw size={14} /> Muat Ulang
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
        <motion.div variants={itemVariants} className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 sm:p-5">
          <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Slip Gaji Saya</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Lihat riwayat slip gaji bulanan, rincian pendapatan dan potongan, serta unduh dokumen slip gaji resmi.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={<FileText className="w-4.5 h-4.5 text-white" />} label="Total Slip Gaji" value={stats.total} color="from-indigo-500 to-blue-500" />
          <StatCard icon={<Calendar className="w-4.5 h-4.5 text-white" />} label="Slip Gaji Terbaru" value={stats.terbaruStr} color="from-emerald-500 to-teal-500" />
          <StatCard icon={<Wallet className="w-4.5 h-4.5 text-white" />} label="Take Home Pay Terakhir" value={formatCurrency(stats.latestThp)} color="from-amber-500 to-orange-500" />
        </div>

        <Card padding={false}>
          <div id="my-slip-gaji-toolbar" className="p-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari bulan, tahun, metode..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">Semua Tahun</option>
                {availableYears.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <select value={emailFilter} onChange={(e) => setEmailFilter(e.target.value)} className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">Semua Email</option>
                <option value="terkirim">Terkirim</option>
                <option value="belum">Belum Terkirim</option>
              </select>
              <Button id="my-slip-gaji-refresh" variant="outline" size="sm" onClick={handleRefresh} loading={refreshing}>
                <RefreshCw size={14} /> Muat Ulang
              </Button>
            </div>
          </div>
          <div id="my-slip-gaji-table">
            <Table columns={columns} data={filteredList} loading={false} emptyMessage="Belum ada slip gaji yang tersedia." compact stickyFirst fit />
          </div>
        </Card>

        <Modal id="my-slip-gaji-detail-modal" isOpen={detailModalOpen} onClose={() => { setDetailModalOpen(false); setSelectedSlipGaji(null); }} title="Detail Slip Gaji" size="lg">
          {detailLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
          )}
          {!detailLoading && !selectedSlipGaji && (
            <p className="text-center text-gray-400 py-8">Data tidak tersedia</p>
          )}
          {!detailLoading && selectedSlipGaji && (
            <div className="space-y-5">
              {detailSections.map((section) => {
                const isRingkasan = section.title === 'Ringkasan';
                return (
                  <div key={section.title}>
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-3">{section.title}</h4>
                    <div className={`grid grid-cols-1 ${isRingkasan ? 'sm:grid-cols-2' : 'sm:grid-cols-2'} gap-x-6 gap-y-2.5`}>
                      {section.fields.map((field) => {
                        const value = fieldValue(field, selectedSlipGaji);
                        const isThp = field.key === 'takeHomePayRes' || field.key === 'takeHomePay';
                        const isRed = field.red;
                        return (
                          <div key={field.key} className={`flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 ${isThp ? 'bg-emerald-50 dark:bg-emerald-900/10 -mx-3 px-3 rounded-lg border-0' : ''}`}>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{field.label}</span>
                            <span className={`text-sm font-semibold text-right ml-4 ${isThp ? 'text-emerald-600 dark:text-emerald-400 text-base' : isRed ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                              {value}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Modal>
      </motion.div>
    </div>
  );
}
