import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Receipt, Wallet, TrendingUp, FileText, Calculator, BadgePercent, Search, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { getProfile } from '../../api/auth';
import { getKaryawanByUserId } from '../../api/karyawan';
import { getSlipGajiByKaryawan } from '../../api/slipGaji';
import { getDetailPph21 } from '../../api/detailPph21';
import { formatCurrency, getMonthName } from '../../utils/formatters';

const jenisBadge = {
  TER: { variant: 'info', label: 'TER' },
  PROGRESIF: { variant: 'purple', label: 'Progresif' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const detailSections = [
  {
    title: 'Identitas',
    fields: [
      { key: 'detailPph21IdRes', label: 'Detail PPh21 ID' },
      { key: 'slipGajiIdRes', label: 'Slip Gaji ID' },
      { key: 'namaKaryawanRes', label: 'Nama Karyawan' },
      { key: 'nipRes', label: 'NIP' },
      { key: 'jabatanRes', label: 'Jabatan' },
      { key: 'statusPtkpRes', label: 'Status PTKP' },
      { key: 'bulanRes', label: 'Bulan' },
      { key: 'tahunRes', label: 'Tahun' },
    ],
  },
  {
    title: 'Penghasilan',
    fields: [
      { key: 'gajiPokokRes', label: 'Gaji Pokok', format: true },
      { key: 'tunjanganRes', label: 'Tunjangan', format: true },
      { key: 'bonusThrRes', label: 'Bonus / THR', format: true },
      { key: 'penghasilanBrutoRes', label: 'Penghasilan Bruto', format: true },
    ],
  },
  {
    title: 'Pengurang',
    fields: [
      { key: 'ptkpRes', label: 'PTKP', format: true },
      { key: 'pkpRes', label: 'PKP', format: true },
      { key: 'penghasilanNetoRes', label: 'Penghasilan Neto', format: true },
    ],
  },
  {
    title: 'Pajak',
    fields: [
      { key: 'jenisPerhitunganRes', label: 'Jenis Perhitungan' },
      { key: 'kategoriTerRes', label: 'Kategori TER' },
      { key: 'tarifRes', label: 'Tarif', render: (v, row) => {
        if (row?.jenisPerhitunganRes === 'PROGRESIF' && (v == null || v === 0)) return 'Progresif Pasal 17';
        return v != null ? `${v}%` : '-';
      }},
      { key: 'tarifTerRes', label: 'Tarif TER', render: (v) => (v != null ? `${v}%` : '-') },
      { key: 'pph21Res', label: 'PPh 21', format: true, red: true },
      { key: 'pph21DipotongRes', label: 'PPh 21 Dipotong', format: true },
      { key: 'pph21DitanggungPerusahaanRes', label: 'PPh 21 Ditanggung Perusahaan', format: true },
    ],
  },
  {
    title: 'Hasil Akhir',
    fields: [
      { key: 'takeHomePayRes', label: 'Take Home Pay', format: true, highlight: 'emerald' },
    ],
  },
];

function annualSection(detail) {
  if (!detail || !detail.brutoSetahunRes) return null;
  return {
    title: 'Tahunan',
    fields: [
      { key: 'brutoSetahunRes', label: 'Bruto Setahun', format: true },
      { key: 'totalPengurangSetahunRes', label: 'Total Pengurang Setahun', format: true },
      { key: 'penghasilanNetoSetahunRes', label: 'Penghasilan Neto Setahun', format: true },
      { key: 'pph21TerutangSetahunRes', label: 'PPh 21 Terutang Setahun', format: true },
      { key: 'totalPph21JanuariNovemberRes', label: 'Total PPh 21 Jan–Nov', format: true },
      { key: 'pph21DesemberRes', label: 'PPh 21 Desember', format: true },
    ],
  };
}

export default function MyDetailPph21Page() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [allDetailPph21, setAllDetailPph21] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const val = (row, key) => {
    if (row == null) return undefined;
    const v = row[key];
    if (v != null) return v;
    const fb = key.replace(/Res$/, '');
    if (fb !== key) return row[fb];
    return undefined;
  };

  const fetchAllData = useCallback(async () => {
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
      if (!karyawanId) {
        try {
          const res = await getKaryawanByUserId(profileData?.userId);
          const data = res?.data;
          if (data) karyawanId = data.karyawanIdRes;
        } catch {}
      }

      if (!karyawanId) {
        setErrorMessage('Profil karyawan belum terhubung dengan akun ini. Hubungi admin.');
        setLoading(false);
        return;
      }

      const slipRes = await getSlipGajiByKaryawan(karyawanId);
      const slips = slipRes?.data || [];

      if (slips.length === 0) {
        setAllDetailPph21([]);
        setLoading(false);
        return;
      }

      const results = await Promise.allSettled(
        slips.map((s) => {
          const id = s.slipGajiIdRes ?? s.slipGajiId;
          return getDetailPph21(id).then((res) => {
            const raw = Array.isArray(res) ? res : (res?.data || []);
            const arr = Array.isArray(raw) ? raw : (raw ? [raw] : []);
            return arr.map((item) => ({
              ...item,
              _periodeLabel: `${getMonthName(val(s, 'bulanRes'))} ${val(s, 'tahunRes')}`,
              _slipBulan: val(s, 'bulanRes'),
              _slipTahun: val(s, 'tahunRes'),
            }));
          }).catch(() => []);
        })
      );

      const merged = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
      const sorted = merged.sort((a, b) => {
        const aKey = (val(b, '_slipTahun') || 0) * 100 + (val(b, '_slipBulan') || 0);
        const bKey = (val(a, '_slipTahun') || 0) * 100 + (val(a, '_slipBulan') || 0);
        return aKey - bKey;
      });

      setAllDetailPph21(sorted);
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return; }
      setErrorMessage(err.response?.data?.message || 'Gagal memuat data');
      toast.error('Gagal memuat data');
    } finally { setLoading(false); }
  }, [user, logout, navigate]);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const profileRes = await getProfile();
      let karyawanId = profileRes?.data?.karyawanId || user?.karyawanId;
      if (!karyawanId) {
        try {
          const res = await getKaryawanByUserId(profileRes?.data?.userId);
          if (res?.data) karyawanId = res.data.karyawanIdRes;
        } catch {}
      }
      if (!karyawanId) { toast.error('Data karyawan tidak ditemukan'); setRefreshing(false); return; }

      const slipRes = await getSlipGajiByKaryawan(karyawanId);
      const slips = slipRes?.data || [];
      const results = await Promise.allSettled(
        slips.map((s) => {
          const id = s.slipGajiIdRes ?? s.slipGajiId;
          return getDetailPph21(id).then((res) => {
            const raw = Array.isArray(res) ? res : (res?.data || []);
            const arr = Array.isArray(raw) ? raw : (raw ? [raw] : []);
            return arr.map((item) => ({
              ...item,
              _periodeLabel: `${getMonthName(val(s, 'bulanRes'))} ${val(s, 'tahunRes')}`,
              _slipBulan: val(s, 'bulanRes'),
              _slipTahun: val(s, 'tahunRes'),
            }));
          }).catch(() => []);
        })
      );
      const merged = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
      const sorted = merged.sort((a, b) => {
        const aKey = (val(b, '_slipTahun') || 0) * 100 + (val(b, '_slipBulan') || 0);
        const bKey = (val(a, '_slipTahun') || 0) * 100 + (val(a, '_slipBulan') || 0);
        return aKey - bKey;
      });
      setAllDetailPph21(sorted);
      toast.success('Data diperbarui');
    } catch { toast.error('Gagal memperbarui data'); }
    finally { setRefreshing(false); }
  };

  const handleDetail = (row) => {
    setSelectedDetail(row);
    setDetailModalOpen(true);
  };

  const summary = useMemo(() => {
    if (allDetailPph21.length === 0) return null;
    return {
      totalPph21: allDetailPph21.reduce((s, d) => s + (val(d, 'pph21Res') || 0), 0),
      takeHomePay: allDetailPph21.reduce((s, d) => s + (val(d, 'takeHomePayRes') || 0), 0),
      penghasilanBruto: allDetailPph21.reduce((s, d) => s + (val(d, 'penghasilanBrutoRes') || 0), 0),
      penghasilanNeto: allDetailPph21.reduce((s, d) => s + (val(d, 'penghasilanNetoRes') || 0), 0),
    };
  }, [allDetailPph21]);

  const filtered = useMemo(() => {
    let result = [...allDetailPph21];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((d) => {
        const periode = (d._periodeLabel || '').toLowerCase();
        const jenis = (val(d, 'jenisPerhitunganRes') || '').toLowerCase();
        const nama = (val(d, 'namaKaryawanRes') || '').toLowerCase();
        return periode.includes(q) || jenis.includes(q) || nama.includes(q);
      });
    }
    if (filterJenis) result = result.filter((d) => val(d, 'jenisPerhitunganRes') === filterJenis);
    return result.map((item, i) => ({ ...item, _no: i + 1 }));
  }, [allDetailPph21, search, filterJenis]);

  const renderTarif = (v, row) => {
    const jenis = val(row, 'jenisPerhitunganRes');
    const tarif = val(row, 'tarifRes') ?? val(row, 'tarifPph21Res');
    if (jenis === 'PROGRESIF' && (tarif == null || tarif === 0)) {
      return <span className="text-purple-600 dark:text-purple-400 font-medium">Progresif Pasal 17</span>;
    }
    if (jenis === 'TER' && tarif == null) {
      return <span className="text-blue-600 dark:text-blue-400 font-medium">Berdasarkan tabel TER</span>;
    }
    return tarif != null ? `${tarif}%` : '-';
  };

  const columns = [
    { key: 'detailPph21IdRes', label: 'ID', render: (v, row) => val(row, 'detailPph21IdRes') },
    { key: '_no', label: 'No' },
    { key: 'slipGajiIdRes', label: 'Slip Gaji ID', render: (v, row) => val(row, 'slipGajiIdRes') },
    { key: '_periodeLabel', label: 'Periode', render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v || '-'}</span> },
    { key: 'jenisPerhitunganRes', label: 'Jenis', render: (v, row) => {
      const j = val(row, 'jenisPerhitunganRes');
      const b = jenisBadge[j] || { variant: 'default', label: j || '-' };
      return <Badge variant={b.variant} size="sm">{b.label}</Badge>;
    }},
    { key: 'kategoriTerRes', label: 'Kategori TER', render: (v, row) => val(row, 'kategoriTerRes') || '-' },
    { key: 'tarifRes', label: 'Tarif', render: renderTarif },
    { key: 'penghasilanBrutoRes', label: 'Bruto', render: (v, row) => formatCurrency(val(row, 'penghasilanBrutoRes')) },
    { key: 'penghasilanNetoRes', label: 'Neto', render: (v, row) => formatCurrency(val(row, 'penghasilanNetoRes')) },
    { key: 'ptkpRes', label: 'PTKP', render: (v, row) => formatCurrency(val(row, 'ptkpRes')) },
    { key: 'pkpRes', label: 'PKP', render: (v, row) => formatCurrency(val(row, 'pkpRes')) },
    { key: 'pph21Res', label: 'PPh 21', render: (v, row) => (
      <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(val(row, 'pph21Res'))}</span>
    )},
    { key: 'actions', label: 'Aksi', render: (_, row) => {
      const id = val(row, 'detailPph21IdRes') || val(row, 'detailPph21Id');
      return (
        <button
          id={`my-detail-pph21-detail-${id}`}
          onClick={() => handleDetail(row)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
          title="Detail"
        >
          <Eye size={14} />
        </button>
      );
    }},
  ];

  if (loading) {
    return (
      <div className="min-w-0 space-y-5">
        <div className="bg-gradient-to-br from-violet-500/10 via-white to-transparent dark:from-violet-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
          <div className="skeleton h-5 w-44 rounded mb-2" />
          <div className="skeleton h-3.5 w-72 rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
              <div className="skeleton h-3 w-20 rounded mb-2" />
              <div className="skeleton h-6 w-28 rounded" />
            </div>
          ))}
        </div>
        <Card padding={false}><Table columns={columns} data={[]} loading compact fit /></Card>
      </div>
    );
  }

  if (errorMessage && allDetailPph21.length === 0) {
    return (
      <div className="min-w-0 space-y-5">
        <div className="bg-gradient-to-br from-violet-500/10 via-white to-transparent dark:from-violet-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Detail PPh 21 Saya</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Lihat rincian perhitungan pajak penghasilan Anda berdasarkan slip gaji yang telah digenerate.</p>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 text-center">
          <Receipt size={36} className="mx-auto mb-3 text-amber-400" />
          <p className="text-sm font-medium text-amber-800 dark:text-amber-400">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="min-w-0 space-y-5">
      <motion.div variants={itemVariants} className="bg-gradient-to-br from-violet-500/10 via-white to-transparent dark:from-violet-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Detail PPh 21 Saya</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Lihat rincian perhitungan pajak penghasilan Anda berdasarkan slip gaji yang telah digenerate.</p>
      </motion.div>

      {summary && (
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total PPh 21</p>
                <p className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(summary.totalPph21)}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">total pajak</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-md shadow-red-500/20">
                <BadgePercent size={18} className="text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Take Home Pay</p>
                <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.takeHomePay)}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">gaji bersih</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20">
                <Wallet size={18} className="text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Penghasilan Bruto</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(summary.penghasilanBruto)}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">sebelum potong</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20">
                <TrendingUp size={18} className="text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Penghasilan Neto</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(summary.penghasilanNeto)}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">setelah pengurang</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                <FileText size={18} className="text-white" />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div variants={itemVariants}>
        <Card padding={false}>
          <div className="bg-gradient-to-r from-violet-50/50 to-white dark:from-violet-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
            <div className="p-3 sm:p-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Riwayat Detail PPh 21</h3>
            </div>
          </div>

          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari periode, jenis, nama..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <select value={filterJenis} onChange={(e) => setFilterJenis(e.target.value)} className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">Semua Jenis</option>
                <option value="TER">TER</option>
                <option value="PROGRESIF">Progresif</option>
              </select>
              <Button variant="outline" size="sm" onClick={handleRefresh} loading={refreshing}>
                <RefreshCw size={14} /> Muat Ulang
              </Button>
            </div>
          </div>

          <div id="my-detail-pph21-table">
            <Table columns={columns} data={filtered} loading={false} emptyMessage="Belum ada data detail PPh 21" compact fit />
          </div>
        </Card>
      </motion.div>

      <Modal id="my-detail-pph21-detail-modal" isOpen={detailModalOpen} onClose={() => { setDetailModalOpen(false); setSelectedDetail(null); }} title="Detail PPh 21" size="lg">
        {selectedDetail && (
          <div className="space-y-6">
            {detailSections.map((section) => (
              <div key={section.title}>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 pb-1.5 border-b border-gray-200 dark:border-gray-700">
                  {section.title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  {section.fields.map((field) => {
                    const v = selectedDetail[field.key];
                    const displayValue = (() => {
                      if (v == null || v === '') return <span className="text-gray-400 dark:text-gray-500">-</span>;
                      if (field.render) return field.render(v, selectedDetail);
                      if (field.format) return formatCurrency(v);
                      return v;
                    })();
                    return (
                      <div key={field.key} className="flex items-center justify-between py-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{field.label}</span>
                        <span className={`text-sm font-semibold text-right ml-4 ${
                          field.highlight === 'emerald'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : field.red
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-gray-900 dark:text-white'
                        }`}>
                          {displayValue}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {(() => {
              const annual = annualSection(selectedDetail);
              if (!annual) return null;
              return (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 pb-1.5 border-b border-gray-200 dark:border-gray-700">{annual.title}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {annual.fields.map((field) => {
                      const v = selectedDetail[field.key];
                      const displayValue = (() => {
                        if (v == null || v === '') return <span className="text-gray-400 dark:text-gray-500">-</span>;
                        if (field.render) return field.render(v);
                        if (field.format) return formatCurrency(v);
                        return v;
                      })();
                      return (
                        <div key={field.key} className="flex items-center justify-between py-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{field.label}</span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white text-right ml-4">{displayValue}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
