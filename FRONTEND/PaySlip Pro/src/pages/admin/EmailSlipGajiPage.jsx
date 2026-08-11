import { useState, useEffect, useCallback } from 'react';
import { Search, Mail, Send, RotateCcw, X, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { getAllSlipGaji } from '../../api/slipGaji';
import { sendEmailSlipGaji } from '../../api/email';
import { formatCurrency, getMonthName } from '../../utils/formatters';

export default function EmailSlipGajiPage() {
  const [slipGajiList, setSlipGajiList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);
  const [sendingAll, setSendingAll] = useState(false);
  const [filterKeyword, setFilterKeyword] = useState('');
  const [filterStatusEmail, setFilterStatusEmail] = useState('');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [selectedSlipGaji, setSelectedSlipGaji] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllSlipGaji();
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setSlipGajiList(items);
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      toast.error(err.response?.data?.message || 'Gagal memuat data slip gaji');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    let result = [...slipGajiList];

    if (filterKeyword) {
      const kw = filterKeyword.toLowerCase();
      result = result.filter((item) => {
        const id = String(item.slipGajiIdRes ?? item.slipGajiId ?? '');
        const nama = (item.namaKaryawanRes || '').toLowerCase();
        const nip = (item.nipRes || '').toLowerCase();
        const bulan = getMonthName(item.bulanRes || item.bulan).toLowerCase();
        const tahun = String(item.tahunRes || item.tahun || '');
        return id.includes(kw) || nama.includes(kw) || nip.includes(kw) || bulan.includes(kw) || tahun.includes(kw);
      });
    }

    if (filterStatusEmail === 'true') {
      result = result.filter((item) => item.statusKirimEmailRes === true);
    } else if (filterStatusEmail === 'false') {
      result = result.filter((item) => item.statusKirimEmailRes !== true);
    }

    setFilteredList(result);
  }, [slipGajiList, filterKeyword, filterStatusEmail]);

  const handleSend = async () => {
    if (!selectedSlipGaji) return;
    const id = selectedSlipGaji.slipGajiIdRes ?? selectedSlipGaji.slipGajiId;
    setSendingId(id);
    setConfirmModalOpen(false);
    try {
      const res = await sendEmailSlipGaji(id);
      toast.success(res?.message || 'Email berhasil dikirim');
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengirim email';
      toast.error(msg);
    } finally { setSendingId(null); }
  };

  const handleSendAll = async () => {
    const unsent = slipGajiList.filter((row) => !row.statusKirimEmailRes);
    if (unsent.length === 0) {
      toast('Semua email sudah terkirim');
      setConfirmModalOpen(false);
      setSelectedSlipGaji(null);
      return;
    }
    setSendingAll(true);
    setConfirmModalOpen(false);
    setSelectedSlipGaji(null);
    let success = 0;
    let failed = 0;
    for (const row of unsent) {
      const id = row.slipGajiIdRes ?? row.slipGajiId;
      try {
        await sendEmailSlipGaji(id);
        success++;
      } catch {
        failed++;
      }
    }
    setSendingAll(false);
    if (failed === 0) {
      toast.success(`${success} email berhasil dikirim`);
    } else {
      toast.error(`${success} terkirim, ${failed} gagal`);
    }
    fetchData();
  };

  const openConfirm = (row) => {
    setSelectedSlipGaji(row);
    setConfirmModalOpen(true);
  };

  const openConfirmAll = () => {
    setSelectedSlipGaji(null);
    setConfirmModalOpen(true);
  };

  const closeConfirm = () => {
    setConfirmModalOpen(false);
    setSelectedSlipGaji(null);
  };

  const unsentCount = slipGajiList.filter((r) => !r.statusKirimEmailRes).length;

  const columns = [
    { key: 'slipGajiIdRes', label: 'ID', sortable: true },
    { key: '_no', label: 'No', sortable: true },
    { key: 'namaKaryawanRes', label: 'Karyawan', sortable: true },
    { key: 'nipRes', label: 'NIP' },
    {
      key: 'bulanRes', label: 'Periode', render: (_v, row) => {
        const bulan = getMonthName(row.bulanRes || row.bulan);
        const tahun = row.tahunRes || row.tahun;
        return `${bulan}/${tahun}`;
      },
    },
    {
      key: 'takeHomePayRes', label: 'Take Home Pay', render: (v) => (
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(v)}</span>
      ),
    },
    {
      key: 'pph21Res', label: 'PPh 21', render: (v) => (
        <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(v)}</span>
      ),
    },
    {
      key: 'statusKirimEmailRes', label: 'Status Email', render: (v) => (
        <Badge variant={v ? 'success' : 'warning'} dot size="sm">
          {v ? 'Terkirim' : 'Belum Terkirim'}
        </Badge>
      ),
    },
    {
      key: 'actions', label: 'Aksi', render: (_, row) => {
        const id = row.slipGajiIdRes ?? row.slipGajiId;
        const isSent = !!row.statusKirimEmailRes;
        const isSending = sendingId === id;
        return (
          <div className="flex items-center gap-1.5">
            <button
              id={`email-slip-gaji-send-${id}`}
              onClick={() => openConfirm(row)}
              disabled={isSending}
              className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 ${
                isSent
                  ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-blue-500'
                  : 'hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300'
              }`}
              title={isSent ? 'Kirim Ulang Email' : 'Kirim Email'}
            >
              {isSending ? <RotateCcw size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </div>
        );
      },
    },
  ];

  const confirmTitle = selectedSlipGaji
    ? 'Konfirmasi Kirim Email'
    : 'Konfirmasi Kirim Semua';

  return (
    <div id="page-email-slip-gaji" className="min-w-0 space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="email-slip-gaji-header" className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Email Slip Gaji</h2>
                <p id="email-slip-gaji-description" className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Kirim slip gaji ke email karyawan dan pantau status pengiriman
                </p>
              </div>
              {!loading && unsentCount > 0 && (
                <Button
                  variant="primary"
                  size="xs"
                  onClick={openConfirmAll}
                  loading={sendingAll}
                >
                  <Mail size={13} /> Kirim Semua ({unsentCount})
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="email-slip-gaji-keyword-input"
                type="text"
                value={filterKeyword}
                onChange={(e) => setFilterKeyword(e.target.value)}
                placeholder="Cari ID/nama/NIP/periode..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <select
              id="email-slip-gaji-status-select"
              value={filterStatusEmail}
              onChange={(e) => setFilterStatusEmail(e.target.value)}
              className="w-40 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">Semua Status</option>
              <option value="true">Terkirim</option>
              <option value="false">Belum Terkirim</option>
            </select>
            {(filterKeyword || filterStatusEmail) && (
              <Button variant="outline" size="xs" onClick={() => { setFilterKeyword(''); setFilterStatusEmail(''); }}>
                <X size={13} /> Reset
              </Button>
            )}
          </div>
        </div>

        <div id="email-slip-gaji-table">
          <Table
            columns={columns}
            data={filteredList}
            loading={loading}
            emptyMessage="Belum ada data slip gaji"
            compact
            stickyFirst
            fit
          />
        </div>

        {!loading && filteredList.length === 0 && !filterKeyword && !filterStatusEmail && (
          <div id="email-slip-gaji-empty-state" className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <Mail size={28} className="text-gray-300 dark:text-gray-600" />
            </div>
            <p className="text-sm text-gray-400 dark:text-gray-500">Belum ada data slip gaji</p>
            <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Generate slip gaji terlebih dahulu</p>
          </div>
        )}
      </Card>

      <Modal
        id="email-slip-gaji-confirm-modal"
        isOpen={confirmModalOpen}
        onClose={closeConfirm}
        title={confirmTitle}
        size="sm"
      >
        {selectedSlipGaji ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Kirim slip gaji ke email <strong>{selectedSlipGaji.namaKaryawanRes || selectedSlipGaji.namaRes}</strong>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500 dark:text-gray-400 text-xs">Slip Gaji ID</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedSlipGaji.slipGajiIdRes ?? selectedSlipGaji.slipGajiId}</p>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 text-xs">NIP</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedSlipGaji.nipRes || '-'}</p>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 text-xs">Periode</span>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {getMonthName(selectedSlipGaji.bulanRes || selectedSlipGaji.bulan)} {selectedSlipGaji.tahunRes || selectedSlipGaji.tahun}
                </p>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 text-xs">Take Home Pay</span>
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(selectedSlipGaji.takeHomePayRes)}
                </p>
              </div>
            </div>
            {selectedSlipGaji.statusKirimEmailRes && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <CheckCircle2 size={14} className="text-blue-500 shrink-0" />
                <p className="text-xs text-blue-700 dark:text-blue-300">Email sebelumnya sudah terkirim. Tindakan ini akan mengirim ulang.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Kirim email slip gaji ke <strong>{unsentCount} karyawan</strong> yang belum terkirim?
              </p>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <CheckCircle2 size={14} className="text-blue-500 shrink-0" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Total {slipGajiList.length} slip gaji, {unsentCount} belum terkirim
              </p>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-3 mt-6">
          <Button id="email-slip-gaji-cancel-button" variant="outline" onClick={closeConfirm}>Batal</Button>
          <Button
            id="email-slip-gaji-confirm-send-button"
            variant="primary"
            onClick={selectedSlipGaji ? handleSend : handleSendAll}
            loading={selectedSlipGaji ? sendingId === (selectedSlipGaji.slipGajiIdRes ?? selectedSlipGaji.slipGajiId) : sendingAll}
          >
            <Send size={14} /> {selectedSlipGaji ? 'Ya, Kirim' : 'Ya, Kirim Semua'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
