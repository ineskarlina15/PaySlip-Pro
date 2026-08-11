import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { getPeriodeGaji, createPeriodeGaji, updatePeriodeGaji, deletePeriodeGaji } from '../../api/periodeGaji';
import { getMonthName } from '../../utils/formatters';

const statusOptions = ['Aktif', 'Tidak Aktif'];

const defaultForm = { bulanReq: new Date().getMonth() + 1, tahunReq: new Date().getFullYear(), statusReq: 'Aktif' };

export default function PeriodeGajiPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [formErrors, setFormErrors] = useState({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPeriodeGaji();
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setData(items);
    } catch (err) {
      if (err.response?.status === 401) {
        window.location.href = '/login';
        return;
      }
      toast.error('Gagal memuat data periode gaji');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const validate = () => {
    const errors = {};
    if (!formData.bulanReq || formData.bulanReq < 1 || formData.bulanReq > 12) {
      errors.bulanReq = 'Bulan harus 1-12';
    }
    if (!formData.tahunReq || formData.tahunReq < 2000) {
      errors.tahunReq = 'Tahun minimal 2000';
    }
    if (!formData.statusReq || formData.statusReq.trim() === '') {
      errors.statusReq = 'Status wajib diisi';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreate = () => {
    setFormData(defaultForm);
    setFormErrors({});
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setFormData({
      bulanReq: item.bulanRes || item.bulan || '',
      tahunReq: item.tahunRes || item.tahun || '',
      statusReq: item.statusRes || item.status || 'Aktif',
    });
    setFormErrors({});
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        bulanReq: Number(formData.bulanReq),
        tahunReq: Number(formData.tahunReq),
        statusReq: formData.statusReq,
      };
      if (editingItem) {
        const id = editingItem.periodeIdRes || editingItem.periodeId;
        await updatePeriodeGaji(id, payload);
        toast.success('Periode gaji berhasil diupdate');
      } else {
        await createPeriodeGaji(payload);
        toast.success('Periode gaji berhasil ditambahkan');
      }
      setModalOpen(false);
      setEditingItem(null);
      setFormData(defaultForm);
      fetchData();
    } catch (err) {
      if (err.response?.status === 401) {
        window.location.href = '/login';
        return;
      }
      const msg = err.response?.data?.message || err.response?.data?.msg || 'Gagal menyimpan periode gaji';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    const bulanNama = getMonthName(item.bulanRes || item.bulan);
    const tahunVal = item.tahunRes || item.tahun;
    if (!confirm(`Yakin ingin menghapus periode ${bulanNama} ${tahunVal}?`)) return;
    try {
      const id = item.periodeIdRes || item.periodeId;
      await deletePeriodeGaji(id);
      toast.success('Periode gaji berhasil dihapus');
      fetchData();
    } catch (err) {
      if (err.response?.status === 401) {
        window.location.href = '/login';
        return;
      }
      toast.error('Gagal menghapus periode gaji');
    }
  };

  const columns = [
    { key: 'periodeIdRes', label: 'ID', sortable: true },
    { key: '_no', label: 'No', sortable: true },
    { key: 'bulanRes', label: 'Bulan', sortable: true, render: (v) => v ? getMonthName(v) : '-' },
    { key: 'tahunRes', label: 'Tahun', sortable: true },
    {
      key: 'statusRes', label: 'Status', render: (v) => {
        const up = (v || '').toUpperCase();
        return (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
            up === 'AKTIF'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-800'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-slate-700'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              up === 'AKTIF' ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-500'
            }`} />
            {v || '-'}
          </span>
        );
      },
    },
    {
      key: 'actions', label: 'Aksi', render: (_, row) => {
        const id = row.periodeIdRes || row.periodeId;
        return (
          <div className="flex items-center gap-2">
            <button
              id={`periode-gaji-edit-${id}`}
              onClick={() => openEdit(row)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
            >
              <Edit size={14} />
            </button>
            <button
              id={`periode-gaji-delete-${id}`}
              onClick={() => handleDelete(row)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div id="page-periode-gaji" className="space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div
            id="periode-gaji-header"
            className="p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3"
          >
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Periode Gaji</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Kelola periode penggajian bulanan</p>
            </div>
            <Button
              id="periode-gaji-add-button"
              variant="primary"
              size="sm"
              onClick={openCreate}
              className="w-full sm:w-auto"
            >
              <Plus size={14} /> Tambah Periode
            </Button>
          </div>
        </div>

        <div id="periode-gaji-table" className="p-0">
          <Table
            columns={columns}
            data={data}
            loading={loading}
            emptyMessage="Belum ada periode gaji"
            compact
            stickyFirst
          />
        </div>
      </Card>

      <Modal
        id="periode-gaji-form-modal"
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingItem(null); setFormErrors({}); }}
        title={editingItem ? 'Edit Periode Gaji' : 'Tambah Periode Gaji'}
      >
        <form id="periode-gaji-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Bulan <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.bulanReq}
                onChange={(e) => setFormData({ ...formData, bulanReq: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Pilih Bulan --</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{getMonthName(i + 1)}</option>
                ))}
              </select>
              {formErrors.bulanReq && <p className="text-xs text-red-500 mt-1">{formErrors.bulanReq}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Tahun <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.tahunReq}
                onChange={(e) => setFormData({ ...formData, tahunReq: Number(e.target.value) })}
                min="2000"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              {formErrors.tahunReq && <p className="text-xs text-red-500 mt-1">{formErrors.tahunReq}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.statusReq}
              onChange={(e) => setFormData({ ...formData, statusReq: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">-- Pilih Status --</option>
              {statusOptions.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            {formErrors.statusReq && <p className="text-xs text-red-500 mt-1">{formErrors.statusReq}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              id="periode-gaji-cancel-button"
              variant="outline"
              onClick={() => { setModalOpen(false); setEditingItem(null); setFormErrors({}); }}
            >
              Batal
            </Button>
            <Button
              id="periode-gaji-submit-button"
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {editingItem ? 'Update' : 'Simpan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
