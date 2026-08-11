import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Download, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import DropZone from '../../components/ui/DropZone';
import {
  getKaryawan,
  createKaryawan,
  updateKaryawan,
  deleteKaryawan,
  uploadKaryawan,
  downloadTemplateKaryawan,
  exportKaryawan,
} from '../../api/karyawan';

const defaultForm = {
  userIdReq: '', kodePtkpReq: '', nipReq: '', namaReq: '', emailReq: '',
  npwpReq: '', punyaNpwpReq: true, jabatanReq: '', tanggalMasukReq: '', statusKaryawanReq: 'TETAP', isActiveReq: true,
};

const ptkpOptions = [
  { value: 'TK/0', label: 'TK/0' }, { value: 'TK/1', label: 'TK/1' },
  { value: 'TK/2', label: 'TK/2' }, { value: 'TK/3', label: 'TK/3' },
  { value: 'K/0', label: 'K/0' }, { value: 'K/1', label: 'K/1' },
  { value: 'K/2', label: 'K/2' }, { value: 'K/3', label: 'K/3' },
];

export default function KaryawanPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, mode: 'create', item: null });
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const k = await getKaryawan(search || undefined);
      setData(k.data || []);
    } catch (err) {
      toast.error('Gagal memuat data karyawan');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setForm(defaultForm);
    setModal({ open: true, mode: 'create', item: null });
  };

  const openEdit = (item) => {
    setForm({
      userIdReq: item.userIdRes || '',
      kodePtkpReq: item.kodePtkpRes || '',
      nipReq: item.nipRes || '',
      namaReq: item.namaRes || '',
      emailReq: item.emailRes || '',
      npwpReq: item.npwpRes || '',
      punyaNpwpReq: item.punyaNpwpRes !== false,
      jabatanReq: item.jabatanRes || '',
      tanggalMasukReq: item.tanggalMasukRes ? item.tanggalMasukRes.split('T')[0] : '',
      statusKaryawanReq: (item.statusKaryawanRes || 'TETAP').toUpperCase(),
      isActiveReq: item.isActiveRes !== false,
    });
    setModal({ open: true, mode: 'edit', item });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...form,
      userIdReq: Number(form.userIdReq) || null,
      npwpReq: form.punyaNpwpReq ? form.npwpReq : null,
    };
    console.log('Payload:', JSON.stringify(payload, null, 2));
    try {
      if (modal.mode === 'create') {
        await createKaryawan(payload);
        toast.success('Karyawan berhasil ditambahkan');
      } else {
        await updateKaryawan(modal.item.karyawanIdRes, payload);
        toast.success('Karyawan berhasil diupdate');
      }
      setModal({ open: false, mode: 'create', item: null });
      fetchData();
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.msg || 'Gagal menyimpan data';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Yakin ingin menonaktifkan ${item.namaRes}?`)) return;
    try {
      await deleteKaryawan(item.karyawanIdRes);
      toast.success('Karyawan dinonaktifkan');
      fetchData();
    } catch {
      toast.error('Gagal menonaktifkan');
    }
  };

  const handleUpload = async (files) => {
    if (files.length === 0) return;
    const file = files[0];

    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('Format file harus .xlsx');
      return;
    }

    try {
      await uploadKaryawan(file);
      toast.success('Upload berhasil');
      fetchData();
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.msg || 'Gagal upload file';
      toast.error(message);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportKaryawan();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'karyawan.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Gagal export');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadTemplateKaryawan();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'template-upload-karyawan.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.msg || 'Gagal download template';
      toast.error(message);
    }
  };

  const columns = [
    { key: 'karyawanIdRes', label: 'ID', sortable: true, render: (v) => <span className="font-mono text-xs">{v}</span> },
    { key: 'nipRes', label: 'NIP', sortable: true },
    { key: 'namaRes', label: 'Nama', sortable: true, render: (v) => <span className="block min-w-0 truncate font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: 'userIdRes', label: 'User ID' },
    { key: 'emailRes', label: 'Email', render: (v) => <span className="block min-w-0 truncate">{v}</span> },
    { key: 'punyaNpwpRes', label: 'NPWP', render: (v, row) => (
      <div className="min-w-0 space-y-1">
        <Badge variant={v !== false ? 'success' : 'warning'}>{v !== false ? 'Ada' : 'Tidak Ada'}</Badge>
        {v !== false && <span className="block min-w-0 truncate text-xs text-gray-500">{row.npwpRes || '-'}</span>}
      </div>
    )},
    { key: 'jabatanRes', label: 'Jabatan', render: (v) => <span className="block min-w-0 truncate">{v}</span> },
    { key: 'statusKaryawanRes', label: 'Status', render: (v) => {
      const up = (v || '').toUpperCase();
      return <Badge variant={up === 'TETAP' ? 'success' : 'warning'}>{v}</Badge>;
    }},
    { key: 'isActiveRes', label: 'Aktif', render: (v) => <Badge variant={v !== false ? 'success' : 'danger'}>{v !== false ? 'Aktif' : 'Nonaktif'}</Badge> },
    { key: 'actions', label: 'Aksi', render: (_, row) => (
      <div className="flex items-center gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"><Edit size={14} /></button>
        <button onClick={() => handleDelete(row)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="w-full max-w-full min-w-0 space-y-6 overflow-x-hidden">
      <Card padding={false} className="overflow-hidden">
        <div className="p-3 sm:p-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-700">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Data Karyawan</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Kelola data karyawan, PTKP, jabatan, dan status aktif.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-2 w-full xl:w-auto xl:min-w-[520px] min-w-0">
            <div className="relative min-w-0">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari karyawan..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <Button variant="outline" size="xs" onClick={handleExport} className="w-full sm:w-auto justify-center"><Download size={13} /> Export</Button>
            <Button variant="primary" size="xs" onClick={openCreate} className="w-full sm:w-auto justify-center"><Plus size={13} /> Tambah</Button>
          </div>
        </div>

        <div className="px-3 sm:px-4 pb-3 sm:pb-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Gunakan template agar format kolom sesuai validasi backend.
            </p>
            <Button variant="outline" size="xs" onClick={handleDownloadTemplate} className="w-full sm:w-auto justify-center">
              <Download size={13} /> Template
            </Button>
          </div>
          <DropZone label="Upload Excel Karyawan" accept=".xlsx" onUpload={handleUpload} />
        </div>

        <div className="px-3 sm:px-4 pb-3 sm:pb-4 min-w-0 xl:hidden">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            {loading ? (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="p-4 space-y-3">
                    <div className="skeleton h-5 w-36 rounded" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="skeleton h-4 w-full rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : data.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">Belum ada data karyawan</div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {data.map((item) => {
                  const status = (item.statusKaryawanRes || '').toUpperCase();
                  return (
                    <div key={item.karyawanIdRes} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.namaRes || '-'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">NIP {item.nipRes || '-'}</p>
                        </div>
                        <Badge variant={item.isActiveRes !== false ? 'success' : 'danger'}>
                          {item.isActiveRes !== false ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">Email</p>
                          <p className="text-gray-700 dark:text-gray-300 truncate">{item.emailRes || '-'}</p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">Jabatan</p>
                          <p className="text-gray-700 dark:text-gray-300 truncate">{item.jabatanRes || '-'}</p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">NPWP</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <Badge variant={item.punyaNpwpRes !== false ? 'success' : 'warning'}>
                              {item.punyaNpwpRes !== false ? 'Ada' : 'Tidak Ada'}
                            </Badge>
                            {item.punyaNpwpRes !== false && (
                              <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.npwpRes || '-'}</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">User ID</p>
                          <p className="font-mono text-gray-700 dark:text-gray-300">{item.userIdRes || '-'}</p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">Status</p>
                          <Badge variant={status === 'TETAP' ? 'success' : 'warning'}>{item.statusKaryawanRes || '-'}</Badge>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Button variant="outline" size="xs" onClick={() => openEdit(item)} className="w-full justify-center">
                          <Edit size={13} /> Edit
                        </Button>
                        <Button variant="danger" size="xs" onClick={() => handleDelete(item)} className="w-full justify-center">
                          <Trash2 size={13} /> Nonaktifkan
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="hidden xl:block px-3 sm:px-4 pb-3 sm:pb-4 min-w-0 max-w-full">
          <Table columns={columns} data={data} loading={loading} emptyMessage="Belum ada data karyawan" compact fit />
        </div>
      </Card>

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, mode: 'create', item: null })} title={modal.mode === 'create' ? 'Tambah Karyawan' : 'Edit Karyawan'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">userIdReq <span className="text-red-500">*</span></label>
              <input type="number" value={form.userIdReq} onChange={(e) => setForm({ ...form, userIdReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Ketik ID user" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">NIP <span className="text-red-500">*</span></label>
              <input type="text" value={form.nipReq} onChange={(e) => setForm({ ...form, nipReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Nama Lengkap <span className="text-red-500">*</span></label>
              <input type="text" value={form.namaReq} onChange={(e) => setForm({ ...form, namaReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Email <span className="text-red-500">*</span></label>
              <input type="email" value={form.emailReq} onChange={(e) => setForm({ ...form, emailReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Punya NPWP?</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, punyaNpwpReq: true })}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    form.punyaNpwpReq
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, punyaNpwpReq: false, npwpReq: '' })}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    !form.punyaNpwpReq
                      ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  Tidak
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                NPWP {form.punyaNpwpReq && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={form.npwpReq}
                onChange={(e) => setForm({ ...form, npwpReq: e.target.value })}
                required={form.punyaNpwpReq}
                disabled={!form.punyaNpwpReq}
                maxLength={16}
                placeholder={form.punyaNpwpReq ? 'Masukkan 16 digit NPWP' : 'Tidak punya NPWP'}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white disabled:bg-gray-100 dark:bg-gray-800 dark:disabled:bg-gray-900 text-sm text-gray-900 disabled:text-gray-400 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              {!form.punyaNpwpReq && (
                <p className="text-xs text-amber-600 dark:text-amber-400">PPh21 akan dihitung 120% dari tarif normal.</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Jabatan <span className="text-red-500">*</span></label>
              <input type="text" value={form.jabatanReq} onChange={(e) => setForm({ ...form, jabatanReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">PTKP</label>
              <select value={form.kodePtkpReq} onChange={(e) => setForm({ ...form, kodePtkpReq: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">-- Pilih PTKP --</option>
                {ptkpOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Tanggal Masuk <span className="text-red-500">*</span></label>
              <input type="date" value={form.tanggalMasukReq} onChange={(e) => setForm({ ...form, tanggalMasukReq: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Status</label>
              <select value={form.statusKaryawanReq} onChange={(e) => setForm({ ...form, statusKaryawanReq: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="TETAP">Tetap</option>
                <option value="KONTRAK">Kontrak</option>
                <option value="MAGANG">Magang</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setModal({ open: false, mode: 'create', item: null })} className="w-full sm:w-auto">Batal</Button>
            <Button type="submit" variant="primary" loading={submitting} className="w-full sm:w-auto">{modal.mode === 'create' ? 'Simpan' : 'Update'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
