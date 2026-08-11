import { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { getUsers, createUser, updateUser, deactivateUser } from '../../api/users';
import api from '../../api/axios';

const defaultForm = { username: '', email: '', password: '', roleCode: 'KARYAWAN', isActive: true };

const roleConfig = {
  SUPER_ADMIN: { badge: 'purple', label: 'Super Admin' },
  FINANCE: { badge: 'info', label: 'Finance' },
  KARYAWAN: { badge: 'success', label: 'Karyawan' },
};

function getErrorMessage(err) {
  const status = err.response?.status;
  if (status === 401) return 'Sesi berakhir, silakan login ulang';
  if (status === 403) return 'Anda tidak memiliki akses';
  if (status === 409) return 'Data sudah digunakan';
  if (status === 400) return err.response?.data?.message || 'Input tidak valid';
  if (status >= 500) return 'Terjadi kesalahan server';
  return err.response?.data?.message || 'Gagal memproses data';
}

export default function UserManagementPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [modal, setModal] = useState({ open: false, mode: 'create', item: null });
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setData(res.data || []);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = data.filter((u) => {
    const matchSearch = !search || u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = !filterRole || u.roleCode === filterRole;
    return matchSearch && matchRole;
  });

  const openCreate = () => { setForm(defaultForm); setModal({ open: true, mode: 'create', item: null }); };
  const openEdit = (item) => {
    setForm({
      username: item.username || '', email: item.email || '', password: '',
      roleCode: item.roleCode || 'KARYAWAN', isActive: item.isActive ?? true,
    });
    setModal({ open: true, mode: 'edit', item });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (modal.mode === 'create') {
        await createUser(form);
        toast.success('User ditambahkan');
      } else {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await updateUser(modal.item.id, payload);
        toast.success('User diupdate');
      }
      setModal({ open: false, mode: 'create', item: null });
      fetchData();
    } catch (err) {
      console.log('Edit error:', err.response?.status, err.response?.data);
      toast.error(getErrorMessage(err));
    }
    finally { setSubmitting(false); }
  };

  const handleToggleActive = async (item) => {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (item.id === currentUser.userId) {
      toast.error('Tidak dapat menonaktifkan akun sendiri');
      return;
    }
    try {
      if (item.isActive) {
        await deactivateUser(item.id);
        toast.success('User dinonaktifkan');
      } else {
        await updateUser(item.id, {
          username: item.username,
          email: item.email,
          roleCode: item.roleCode,
          isActive: true
        });
        toast.success('User diaktifkan');
      }
      fetchData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true, render: (v) => <span className="font-mono text-xs">{v}</span> },
    { key: 'username', label: 'Username', sortable: true },
    { key: 'email', label: 'Email', render: (v) => <span className="block max-w-[220px] truncate">{v}</span> },
    { key: 'roleCode', label: 'Role', render: (v) => {
      const cfg = roleConfig[v] || { badge: 'default', label: v };
      return <Badge variant={cfg.badge}>{cfg.label}</Badge>;
    }},
    { key: 'isActive', label: 'Status', render: (v) => <Badge variant={v ? 'success' : 'danger'}>{v ? 'Aktif' : 'Nonaktif'}</Badge> },
    { key: 'actions', label: 'Aksi', render: (_, row) => (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>Edit</Button>
        <Button variant={row.isActive ? 'danger' : 'success'} size="sm" onClick={() => handleToggleActive(row)}>
          {row.isActive ? 'Nonaktifkan' : 'Aktifkan'}
        </Button>
      </div>
    )},
  ];

  return (
    <div className="min-w-0 space-y-4">
      <Card padding={false} className="overflow-hidden">
        <div className="p-3 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">User Management</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Kelola akun dan role pengguna PaySlip Pro.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_160px_auto] gap-2 w-full lg:w-auto lg:min-w-[560px]">
          <div className="relative min-w-0">
            <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari user..." className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="">Semua Role</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="FINANCE">Finance</option>
            <option value="KARYAWAN">Karyawan</option>
          </select>
          <Button variant="primary" size="xs" onClick={openCreate} className="w-full sm:w-auto justify-center"><Plus size={13} /> Tambah</Button>
        </div>
      </div>
      <div className="p-3 sm:p-4 min-w-0">
        <Table columns={columns} data={filtered} loading={loading} emptyMessage="Belum ada user" compact />
      </div>
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, mode: 'create', item: null })} title={modal.mode === 'create' ? 'Tambah User' : 'Edit User'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Username <span className="text-red-500">*</span></label>
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Email <span className="text-red-500">*</span></label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password {modal.mode === 'create' && <span className="text-red-500">*</span>}</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={modal.mode === 'create'} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Role</label>
            <select value={form.roleCode} onChange={(e) => setForm({ ...form, roleCode: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="FINANCE">Finance</option>
              <option value="KARYAWAN">Karyawan</option>
            </select>
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setModal({ open: false, mode: 'create', item: null })} className="w-full sm:w-auto">Batal</Button>
            <Button type="submit" variant="primary" loading={submitting} className="w-full sm:w-auto">Simpan</Button>
          </div>
        </form>
      </Modal>
      </Card>
    </div>
  );
}
