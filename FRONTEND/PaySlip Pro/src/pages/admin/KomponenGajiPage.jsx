import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Eye, Edit, Trash2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import MoneyInput from '../../components/ui/MoneyInput';
import { getKomponenGaji, getKomponenGajiById, createKomponenGaji, updateKomponenGaji, deleteKomponenGaji } from '../../api/komponenGaji';
import { getKaryawan } from '../../api/karyawan';
import { formatCurrency } from '../../utils/formatters';

const defaultForm = {
  karyawanIdReq: '',
  gajiPokokReq: '',
  tunjanganReq: '',
  bonusReq: '',
  jkkPerusahaanReq: '',
  jkmPerusahaanReq: '',
  jpkPerusahaanReq: '',
  jhtKaryawanReq: '',
  jpKaryawanReq: '',
  iuranPensiunReq: '',
  metodePph21Req: 'GROSS',
};

const metodeOptions = [
  { value: '', label: 'Semua' },
  { value: 'GROSS', label: 'Gross' },
  { value: 'NET', label: 'Net' },
  { value: 'GROSS_UP', label: 'Gross Up' },
];

const metodeBadge = {
  GROSS: { variant: 'info', label: 'Gross' },
  NET: { variant: 'success', label: 'Net' },
  GROSS_UP: { variant: 'purple', label: 'Gross Up' },
};

const komponenFields = [
  { key: 'gajiPokok', label: 'Gaji Pokok' },
  { key: 'tunjangan', label: 'Tunjangan' },
  { key: 'bonus', label: 'Bonus' },
  { key: 'jkkPerusahaan', label: 'JKK Perusahaan' },
  { key: 'jkmPerusahaan', label: 'JKM Perusahaan' },
  { key: 'jpkPerusahaan', label: 'JPK Perusahaan' },
  { key: 'jhtKaryawan', label: 'JHT Karyawan' },
  { key: 'jpKaryawan', label: 'JP Karyawan' },
  { key: 'iuranPensiun', label: 'Iuran Pensiun' },
];

const detailSections = [
  {
    title: 'Penghasilan',
    fields: ['gajiPokokRes', 'tunjanganRes', 'bonusRes'],
  },
  {
    title: 'BPJS & Iuran',
    fields: ['jkkPerusahaanRes', 'jkmPerusahaanRes', 'jpkPerusahaanRes', 'jhtKaryawanRes', 'jpKaryawanRes', 'iuranPensiunRes'],
  },
];

const fieldLabels = {
  gajiPokokRes: 'Gaji Pokok',
  tunjanganRes: 'Tunjangan',
  bonusRes: 'Bonus',
  jkkPerusahaanRes: 'JKK Perusahaan',
  jkmPerusahaanRes: 'JKM Perusahaan',
  jpkPerusahaanRes: 'JPK Perusahaan',
  jhtKaryawanRes: 'JHT Karyawan',
  jpKaryawanRes: 'JP Karyawan',
  iuranPensiunRes: 'Iuran Pensiun',
};

export default function KomponenGajiPage() {
  const [data, setData] = useState([]);
  const [karyawanList, setKaryawanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState('');
  const [filterMetode, setFilterMetode] = useState('');
  const [modal, setModal] = useState({ open: false, mode: 'create', item: null });
  const [detailModal, setDetailModal] = useState({ open: false, data: null, loading: false });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const karyawanMap = {};
  karyawanList.forEach((k) => { karyawanMap[k.karyawanIdRes] = k; });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [res, k] = await Promise.all([
        getKomponenGaji(),
        getKaryawan().catch(() => ({ data: [] })),
      ]);
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setData(items);
      setKaryawanList(k.data || []);
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      toast.error('Gagal memuat data komponen gaji');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const getNamaKaryawan = (item) => item.namaKaryawanRes || karyawanMap[item.karyawanIdRes]?.namaRes || '-';

  const filtered = data.filter((d) => {
    const nama = getNamaKaryawan(d).toLowerCase();
    const metode = (d.metodePph21Res || '').toLowerCase();
    const q = search.toLowerCase();
    const matchSearch = !search || nama.includes(q) || metode.includes(q);
    const matchMetode = !filterMetode || d.metodePph21Res === filterMetode;
    return matchSearch && matchMetode;
  });

  const openCreate = () => {
    setForm(defaultForm);
    setModal({ open: true, mode: 'create', item: null });
  };

  const openEdit = (item) => {
    setForm({
      karyawanIdReq: item.karyawanIdRes || '',
      gajiPokokReq: item.gajiPokokRes ?? '',
      tunjanganReq: item.tunjanganRes ?? '',
      bonusReq: item.bonusRes ?? '',
      jkkPerusahaanReq: item.jkkPerusahaanRes ?? '',
      jkmPerusahaanReq: item.jkmPerusahaanRes ?? '',
      jpkPerusahaanReq: item.jpkPerusahaanRes ?? '',
      jhtKaryawanReq: item.jhtKaryawanRes ?? '',
      jpKaryawanReq: item.jpKaryawanRes ?? '',
      iuranPensiunReq: item.iuranPensiunRes ?? '',
      metodePph21Req: item.metodePph21Res || 'GROSS',
    });
    setModal({ open: true, mode: 'edit', item });
  };

  const openDetail = async (row) => {
    setDetailModal({ open: true, data: null, loading: true });
    try {
      const id = row.komponenGajiIdRes || row.komponenGajiId;
      const res = await getKomponenGajiById(id);
      setDetailModal({ open: true, data: res.data || res, loading: false });
    } catch {
      setDetailModal({ open: true, data: row, loading: false });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form, karyawanIdReq: Number(form.karyawanIdReq) };
    ['gajiPokokReq','tunjanganReq','bonusReq','jkkPerusahaanReq','jkmPerusahaanReq',
     'jpkPerusahaanReq','jhtKaryawanReq','jpKaryawanReq','iuranPensiunReq'].forEach((k) => {
      if (payload[k] === '' || payload[k] == null) payload[k] = 0;
    });
    try {
      if (modal.mode === 'create') {
        await createKomponenGaji(payload);
        toast.success('Komponen gaji berhasil ditambahkan');
      } else {
        await updateKomponenGaji(modal.item.komponenGajiIdRes, payload);
        toast.success('Komponen gaji berhasil diperbarui');
      }
      setModal({ open: false, mode: 'create', item: null });
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.msg || 'Gagal menyimpan komponen gaji';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (item) => {
    setActionLoading(`delete-${item.komponenGajiIdRes}`);
    setConfirmDelete(null);
    try {
      await deleteKomponenGaji(item.komponenGajiIdRes);
      toast.success('Komponen gaji berhasil dihapus');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus komponen gaji');
    } finally { setActionLoading(null); }
  };

  const columns = [
    { key: 'komponenGajiIdRes', label: 'ID', sortable: true },
    { key: '_no', label: 'No', sortable: true },
    { key: 'namaKaryawanRes', label: 'Karyawan', sortable: true, render: (_v, row) => getNamaKaryawan(row) },
    { key: 'gajiPokokRes', label: 'Gaji Pokok', render: (v) => formatCurrency(v) },
    { key: 'tunjanganRes', label: 'Tunjangan', render: (v) => formatCurrency(v) },
    { key: 'bonusRes', label: 'Bonus', render: (v) => formatCurrency(v) },
    { key: 'jkkPerusahaanRes', label: 'JKK Perusahaan', render: (v) => formatCurrency(v) },
    { key: 'jkmPerusahaanRes', label: 'JKM Perusahaan', render: (v) => formatCurrency(v) },
    { key: 'jpkPerusahaanRes', label: 'JPK Perusahaan', render: (v) => formatCurrency(v) },
    { key: 'jhtKaryawanRes', label: 'JHT Karyawan', render: (v) => formatCurrency(v) },
    { key: 'jpKaryawanRes', label: 'JP Karyawan', render: (v) => formatCurrency(v) },
    { key: 'iuranPensiunRes', label: 'Iuran Pensiun', render: (v) => formatCurrency(v) },
    {
      key: 'metodePph21Res', label: 'Metode PPh21', render: (v) => {
        const b = metodeBadge[v] || { variant: 'default', label: v };
        return <Badge variant={b.variant} size="sm">{b.label}</Badge>;
      },
    },
    {
      key: 'actions', label: 'Aksi', render: (_, row) => {
        const id = row.komponenGajiIdRes || row.komponenGajiId;
        return (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => openDetail(row)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
              title="Detail"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => openEdit(row)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-amber-500 transition-colors"
              title="Edit"
            >
              <Edit size={14} />
            </button>
            <button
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
    <div id="page-komponen-gaji" className="min-w-0 space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="komponen-gaji-header" className="p-3 sm:p-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Komponen Gaji</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Kelola gaji pokok, tunjangan, iuran, dan metode PPh21 karyawan sebagai dasar perhitungan payroll bulanan.</p>
          </div>
        </div>

        <div id="komponen-gaji-toolbar" className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="komponen-gaji-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari karyawan atau metode PPh21..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <select
              id="komponen-gaji-filter-metode"
              value={filterMetode}
              onChange={(e) => setFilterMetode(e.target.value)}
              className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {metodeOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <Button id="komponen-gaji-tambah" variant="primary" size="sm" onClick={openCreate}>
              <Plus size={14} /> Tambah Komponen Gaji
            </Button>
          </div>
        </div>
  
        <div id="komponen-gaji-table">
          <Table
            columns={columns}
            data={filtered}
            loading={loading}
            emptyMessage="Belum ada komponen gaji"
            compact
            fit
          />
        </div>
      </Card>

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, mode: 'create', item: null })}
        title={modal.mode === 'create' ? 'Tambah Komponen Gaji' : 'Edit Komponen Gaji'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Karyawan <span className="text-red-500">*</span>
            </label>
            <select
              value={form.karyawanIdReq}
              onChange={(e) => setForm({ ...form, karyawanIdReq: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">-- Pilih Karyawan --</option>
              {karyawanList.map((k) => (
                <option key={k.karyawanIdRes} value={k.karyawanIdRes}>
                  {k.nipRes} - {k.namaRes}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {komponenFields.map((f) => (
              <MoneyInput
                key={f.key}
                label={f.label}
                value={form[`${f.key}Req`]}
                onChange={(v) => setForm({ ...form, [`${f.key}Req`]: v })}
                placeholder="Rp 0"
              />
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Metode PPh 21 <span className="text-red-500">*</span>
            </label>
            <select
              value={form.metodePph21Req}
              onChange={(e) => setForm({ ...form, metodePph21Req: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="GROSS">Gross</option>
              <option value="NET">Net</option>
              <option value="GROSS_UP">Gross Up</option>
            </select>
            <p className="text-xs text-gray-400 mt-1">
              <strong>Gross:</strong> PPh dipotong dari gaji karyawan &middot;
              <strong>Net:</strong> PPh ditanggung perusahaan (tidak menambah bruto) &middot;
              <strong>Gross Up:</strong> Perusahaan beri tunjangan pajak, pajak dihitung ulang
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button variant="outline" onClick={() => setModal({ open: false, mode: 'create', item: null })}>
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {modal.mode === 'create' ? 'Simpan' : 'Update'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        id="komponen-gaji-detail-modal"
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, data: null, loading: false })}
        title="Detail Komponen Gaji"
        size="lg"
      >
        {detailModal.loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        )}
        {!detailModal.loading && !detailModal.data && (
          <p className="text-center text-gray-400 py-8">Data tidak tersedia</p>
        )}
        {!detailModal.loading && detailModal.data && (() => {
          const d = detailModal.data;
          const nama = d.namaKaryawanRes || karyawanMap[d.karyawanIdRes]?.namaRes || '-';
          const nip = d.nipRes || karyawanMap[d.karyawanIdRes]?.nipRes || '-';
          const metode = d.metodePph21Res || '-';
          const b = metodeBadge[metode] || { variant: 'default', label: metode };
          return (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                    {nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{nama}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{nip}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <Badge variant={b.variant} size="md">{b.label}</Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {detailSections.map((section) => (
                  <div key={section.title} className="space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-1.5">
                      {section.title}
                    </h4>
                    <div className="space-y-2">
                      {section.fields.map((key) => {
                        const val = d[key];
                        return (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{fieldLabels[key] || key}</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {val != null ? formatCurrency(val) : '-'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Metode PPh 21</span>
                  <Badge variant={b.variant} size="md">{b.label}</Badge>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {metode === 'GROSS' && 'Pajak dipotong langsung dari penghasilan karyawan.'}
                  {metode === 'NET' && 'Pajak ditanggung perusahaan, tidak menambah penghasilan bruto karyawan.'}
                  {metode === 'GROSS_UP' && 'Perusahaan memberikan tunjangan pajak dan pajak dihitung ulang dari penghasilan bruto baru.'}
                </p>
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Konfirmasi Hapus"
        size="sm"
      >
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Yakin ingin menghapus komponen gaji <strong>{getNamaKaryawan(confirmDelete || {})}</strong>? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmDelete(null)}>Batal</Button>
          <Button variant="danger" onClick={() => handleDelete(confirmDelete)}>
            Ya, Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}
