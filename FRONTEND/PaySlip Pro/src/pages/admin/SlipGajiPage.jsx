import { useState, useEffect, useCallback } from 'react';
import { Search, Download, Eye, Mail, Trash2, RotateCcw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import {
  getAllSlipGaji, getSlipGaji, getSlipGajiById,
  downloadSlipGajiPdf, emailSlipGaji, deleteSlipGaji,
} from '../../api/slipGaji';
import { getMonthName, formatCurrency, formatDate } from '../../utils/formatters';

const defaultFilters = { keyword: '', karyawanId: '', bulan: '', tahun: '', statusKirimEmail: '' };

const detailFields = [
  { key: 'slipGajiIdRes', label: 'Slip Gaji ID' },
  { key: 'periodeIdRes', label: 'Periode ID' },
  { key: 'bulanRes', label: 'Bulan', render: (v) => getMonthName(v) },
  { key: 'tahunRes', label: 'Tahun' },
  { key: 'karyawanIdRes', label: 'Karyawan ID' },
  { key: 'namaKaryawanRes', label: 'Nama Karyawan' },
  { key: 'nipRes', label: 'NIP' },
  { key: 'gajiPokokRes', label: 'Gaji Pokok', format: true },
  { key: 'tunjanganJabatanRes', label: 'Tunjangan Jabatan', format: true },
  { key: 'bonusRes', label: 'Bonus', format: true },
  { key: 'jkkPerusahaanRes', label: 'JKK Perusahaan', format: true },
  { key: 'jkmPerusahaanRes', label: 'JKM Perusahaan', format: true },
  { key: 'jpkPerusahaanRes', label: 'JPK Perusahaan', format: true },
  { key: 'jhtKaryawanRes', label: 'JHT Karyawan', format: true },
  { key: 'jpKaryawanRes', label: 'JP Karyawan', format: true },
  { key: 'iuranPensiunRes', label: 'Iuran Pensiun', format: true },
  { key: 'gajiBrutoRes', label: 'Gaji Bruto', format: true },
  { key: 'pengurangPajakRes', label: 'Pengurang Pajak', format: true },
  { key: 'penghasilanNetoRes', label: 'Penghasilan Neto', format: true },
  { key: 'metodePph21Res', label: 'Metode PPh 21' },
  { key: 'skemaPph21Res', label: 'Skema PPh 21' },
  { key: 'kategoriTerRes', label: 'Kategori TER' },
  { key: 'tarifPph21Res', label: 'Tarif PPh 21', render: (v) => (v != null ? `${v}%` : '-') },
  { key: 'pph21Res', label: 'PPh 21', format: true },
  { key: 'pph21DitanggungSiapaRes', label: 'PPh 21 Ditanggung' },
  { key: 'grossUpTambahanRes', label: 'Gross Up Tambahan', format: true },
  { key: 'takeHomePayRes', label: 'Take Home Pay', format: true },
  { key: 'totalBebanPerusahaanRes', label: 'Total Beban Perusahaan', format: true },
  { key: 'statusKirimEmailRes', label: 'Status Kirim Email', render: (v) => v ? 'Terkirim' : 'Belum Terkirim' },
  { key: 'createdAtRes', label: 'Tanggal Generate', render: (v) => formatDate(v) },
];

export default function SlipGajiPage() {
  const [slipGajiList, setSlipGajiList] = useState([]);
  const [selectedSlipGaji, setSelectedSlipGaji] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllSlipGaji();
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setSlipGajiList(items);
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      toast.error('Gagal memuat data slip gaji');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const params = {};
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.karyawanId) params.karyawanId = Number(filters.karyawanId);
      if (filters.bulan) params.bulan = Number(filters.bulan);
      if (filters.tahun) params.tahun = Number(filters.tahun);
      if (filters.statusKirimEmail) params.statusKirimEmail = filters.statusKirimEmail;
      const res = await getSlipGaji(params);
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setSlipGajiList(items);
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      toast.error(err.response?.data?.message || 'Gagal mencari data');
    } finally { setLoading(false); }
  };

  const handleReset = () => {
    setFilters(defaultFilters);
    fetchAll();
  };

  const openDetail = async (row) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedSlipGaji(null);
    try {
      const id = row.slipGajiIdRes || row.slipGajiId;
      const res = await getSlipGajiById(id);
      setSelectedSlipGaji(res.data);
    } catch (err) {
      toast.error('Gagal memuat detail slip gaji');
      setDetailModalOpen(false);
    } finally { setDetailLoading(false); }
  };

  const handleDownload = async (id) => {
    setActionLoading(`download-${id}`);
    try {
      const blob = await downloadSlipGajiPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `slip-gaji-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF berhasil diunduh');
    } catch (err) {
      toast.error('Gagal download PDF');
    } finally { setActionLoading(null); }
  };

  const handleEmail = async (id) => {
    setActionLoading(`email-${id}`);
    setConfirmEmail(null);
    try {
      await emailSlipGaji(id);
      toast.success('Email berhasil dikirim');
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal kirim email';
      toast.error(msg);
    } finally { setActionLoading(null); }
  };

  const handleDelete = async (id) => {
    setActionLoading(`delete-${id}`);
    setConfirmDelete(null);
    try {
      await deleteSlipGaji(id);
      toast.success('Slip gaji berhasil dihapus');
      fetchAll();
    } catch (err) {
      toast.error('Gagal menghapus slip gaji');
    } finally { setActionLoading(null); }
  };

  const fieldValue = (field, value) => {
    if (value == null || value === '') return '-';
    if (field.render) return field.render(value);
    if (field.format) return formatCurrency(value);
    return value;
  };

  const columns = [
    { key: 'slipGajiIdRes', label: 'ID', sortable: true },
    { key: '_no', label: 'No', sortable: true },
    { key: 'bulanRes', label: 'Periode', render: (_v, row) => `${getMonthName(row.bulanRes || row.bulan)} ${row.tahunRes || row.tahun}` },
    { key: 'namaKaryawanRes', label: 'Karyawan', sortable: true },
    { key: 'nipRes', label: 'NIP' },
    { key: 'gajiPokokRes', label: 'Gaji Pokok', render: (v) => formatCurrency(v) },
    { key: 'gajiBrutoRes', label: 'Gaji Bruto', render: (v) => formatCurrency(v) },
    { key: 'pph21Res', label: 'PPh 21', render: (v) => <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(v)}</span> },
    { key: 'takeHomePayRes', label: 'THP', render: (v) => <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(v)}</span> },
    {
      key: 'statusKirimEmailRes', label: 'Status Email', render: (v) => (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
          v
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-800'
            : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-800'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${v ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {v ? 'Terkirim' : 'Belum'}
        </span>
      ),
    },
    { key: 'createdAtRes', label: 'Tanggal', render: (v) => formatDate(v) },
    {
      key: 'actions', label: 'Aksi', render: (_, row) => {
        const id = row.slipGajiIdRes || row.slipGajiId;
        return (
          <div className="flex items-center gap-1.5">
            <button
              id={`slip-gaji-detail-${id}`}
              onClick={() => openDetail(row)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
              title="Detail"
            >
              <Eye size={14} />
            </button>
            <button
              id={`slip-gaji-download-${id}`}
              onClick={() => handleDownload(id)}
              disabled={actionLoading === `download-${id}`}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-emerald-500 transition-colors disabled:opacity-40"
              title="Download PDF"
            >
              {actionLoading === `download-${id}` ? <RotateCcw size={14} className="animate-spin" /> : <Download size={14} />}
            </button>
            <button
              id={`slip-gaji-email-${id}`}
              onClick={() => setConfirmEmail(row)}
              disabled={actionLoading === `email-${id}`}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-blue-500 transition-colors disabled:opacity-40"
              title="Kirim Email"
            >
              {actionLoading === `email-${id}` ? <RotateCcw size={14} className="animate-spin" /> : <Mail size={14} />}
            </button>
            <button
              id={`slip-gaji-delete-${id}`}
              onClick={() => setConfirmDelete(row)}
              disabled={actionLoading === `delete-${id}`}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
              title="Hapus"
            >
              {actionLoading === `delete-${id}` ? <RotateCcw size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div id="page-slip-gaji" className="min-w-0 space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="slip-gaji-header" className="p-3 sm:p-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Slip Gaji</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Kelola slip gaji karyawan</p>
          </div>
        </div>

        <form id="slip-gaji-filter-form" onSubmit={handleSearch} className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="slip-gaji-filter-keyword"
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                placeholder="Cari nama/NIP..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <input
              id="slip-gaji-filter-karyawan-id"
              type="number"
              value={filters.karyawanId}
              onChange={(e) => setFilters({ ...filters, karyawanId: e.target.value })}
              placeholder="ID Karyawan"
              className="w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              id="slip-gaji-filter-bulan"
              type="number"
              value={filters.bulan}
              onChange={(e) => setFilters({ ...filters, bulan: e.target.value })}
              placeholder="Bulan"
              min="1" max="12"
              className="w-20 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              id="slip-gaji-filter-tahun"
              type="number"
              value={filters.tahun}
              onChange={(e) => setFilters({ ...filters, tahun: e.target.value })}
              placeholder="Tahun"
              className="w-24 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <select
              id="slip-gaji-filter-status-email"
              value={filters.statusKirimEmail}
              onChange={(e) => setFilters({ ...filters, statusKirimEmail: e.target.value })}
              className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">Semua Email</option>
              <option value="true">Terkirim</option>
              <option value="false">Belum</option>
            </select>
            <div className="flex gap-2">
              <Button id="slip-gaji-search-button" type="submit" variant="primary" size="sm">
                <Search size={14} /> Cari
              </Button>
              <Button id="slip-gaji-reset-button" type="button" variant="outline" size="sm" onClick={handleReset}>
                <X size={14} /> Reset
              </Button>
            </div>
          </div>
        </form>

        <div id="slip-gaji-table">
          <Table
            columns={columns}
            data={slipGajiList}
            loading={loading}
            emptyMessage="Belum ada data slip gaji"
            compact
            stickyFirst
            fit
          />
        </div>
      </Card>

      <Modal
        id="slip-gaji-detail-modal"
        isOpen={detailModalOpen}
        onClose={() => { setDetailModalOpen(false); setSelectedSlipGaji(null); }}
        title="Detail Slip Gaji"
        size="lg"
      >
        {detailLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        )}
        {!detailLoading && !selectedSlipGaji && (
          <p className="text-center text-gray-400 py-8">Data tidak tersedia</p>
        )}
        {!detailLoading && selectedSlipGaji && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {detailFields.map((field) => {
              const value = selectedSlipGaji[field.key];
              return (
                <div key={field.key} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{field.label}</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white text-right ml-4">
                    {fieldValue(field, value)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!confirmEmail}
        onClose={() => setConfirmEmail(null)}
        title="Konfirmasi Kirim Email"
        size="sm"
      >
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Yakin ingin mengirim email slip gaji ke <strong>{confirmEmail?.namaKaryawanRes || confirmEmail?.namaRes}</strong>?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmEmail(null)}>Batal</Button>
          <Button variant="primary" onClick={() => handleEmail(confirmEmail?.slipGajiIdRes || confirmEmail?.slipGajiId)}>
            Ya, Kirim
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Konfirmasi Hapus"
        size="sm"
      >
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Yakin ingin menghapus slip gaji <strong>{confirmDelete?.namaKaryawanRes || confirmDelete?.namaRes}</strong>? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmDelete(null)}>Batal</Button>
          <Button variant="danger" onClick={() => handleDelete(confirmDelete?.slipGajiIdRes || confirmDelete?.slipGajiId)}>
            Ya, Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}
