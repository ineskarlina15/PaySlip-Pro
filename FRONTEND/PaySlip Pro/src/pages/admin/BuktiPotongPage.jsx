import { useState, useEffect } from 'react';
import { Search, Download, RotateCcw, Eye, FileText, AlertCircle, UserCheck, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { getKaryawan } from '../../api/karyawan';
import { getBuktiPotong, searchBuktiPotong, downloadBuktiPotongPdf } from '../../api/laporan';
import { formatCurrency, formatDate } from '../../utils/formatters';

const statusPajakVariant = {
  NIHIL: 'success',
  LEBIH_BAYAR: 'info',
  KURANG_BAYAR: 'warning',
  TERUTANG: 'danger',
  default: 'default',
};

export default function BuktiPotongPage() {
  const [karyawanList, setKaryawanList] = useState([]);
  const [selectedKaryawanId, setSelectedKaryawanId] = useState('');
  const [tahunPajak, setTahunPajak] = useState(new Date().getFullYear());
  const [keyword, setKeyword] = useState('');
  const [buktiPotongList, setBuktiPotongList] = useState([]);
  const [selectedBuktiPotong, setSelectedBuktiPotong] = useState(null);
  const [loadingKaryawan, setLoadingKaryawan] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [exporting, setExporting] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchKaryawan = async () => {
      setLoadingKaryawan(true);
      try {
        const res = await getKaryawan();
        setKaryawanList(res.data || []);
      } catch (err) {
        if (err.response?.status === 401) { window.location.href = '/login'; return; }
        toast.error('Gagal memuat daftar karyawan');
      } finally { setLoadingKaryawan(false); }
    };
    fetchKaryawan();
  }, []);

  const handleLihatDetail = async () => {
    if (!selectedKaryawanId || !tahunPajak) return;
    setLoadingDetail(true);
    setErrorMessage('');
    try {
      const res = await getBuktiPotong(Number(selectedKaryawanId), Number(tahunPajak));
      if (res?.data) {
        setSelectedBuktiPotong(res.data);
        setDetailModalOpen(true);
      } else {
        setSelectedBuktiPotong(null);
        setDetailModalOpen(true);
        toast.error(res?.message || 'Data bukti potong tidak ditemukan');
      }
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      const msg = err.response?.data?.message || 'Gagal memuat detail bukti potong';
      toast.error(msg);
      setErrorMessage(msg);
    } finally { setLoadingDetail(false); }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!tahunPajak) return;
    setLoadingSearch(true);
    setErrorMessage('');
    try {
      const params = { tahun: Number(tahunPajak) };
      if (keyword) params.keyword = keyword;
      const res = await searchBuktiPotong(params);
      const items = (res.data || []).map((item, i) => ({ ...item, _no: i + 1 }));
      setBuktiPotongList(items);
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      const msg = err.response?.data?.message || 'Gagal mencari data';
      setErrorMessage(msg);
      setBuktiPotongList([]);
      toast.error(msg);
    } finally { setLoadingSearch(false); }
  };

  const handleReset = () => {
    setSelectedKaryawanId('');
    setKeyword('');
    setBuktiPotongList([]);
    setErrorMessage('');
  };

  const handleDownload = async (karyawanId, tahun) => {
    setExporting(`download-${karyawanId}-${tahun}`);
    try {
      const res = await downloadBuktiPotongPdf(karyawanId, tahun);
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bukti-potong-1721-a1-${karyawanId}-${tahun}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Bukti potong berhasil diunduh');
    } catch {
      toast.error('Gagal download bukti potong');
    } finally { setExporting(null); }
  };

  const handleDownloadFromModal = async () => {
    if (!selectedBuktiPotong) return;
    await handleDownload(selectedBuktiPotong.karyawanId, selectedBuktiPotong.tahunPajak);
  };

  const openDetail = async (row) => {
    setLoadingDetail(true);
    setDetailModalOpen(true);
    setSelectedBuktiPotong(null);
    try {
      const res = await getBuktiPotong(Number(row.karyawanId), Number(row.tahunPajak));
      if (res?.data) {
        setSelectedBuktiPotong(res.data);
      } else {
        toast.error(res?.message || 'Data bukti potong tidak ditemukan');
        setDetailModalOpen(false);
      }
    } catch (err) {
      toast.error('Gagal memuat detail bukti potong');
      setDetailModalOpen(false);
    } finally { setLoadingDetail(false); }
  };

  const columns = [
    { key: 'karyawanId', label: 'ID' },
    { key: '_no', label: 'No' },
    { key: 'karyawanId', label: 'Karyawan ID' },
    { key: 'nip', label: 'NIP' },
    { key: 'namaKaryawan', label: 'Nama Karyawan' },
    { key: 'tahunPajak', label: 'Tahun Pajak' },
    { key: 'statusPtkp', label: 'Status PTKP' },
    { key: 'jabatan', label: 'Jabatan' },
    { key: 'penghasilanBrutoSetahun', label: 'Bruto Setahun', render: (v) => formatCurrency(v) },
    { key: 'pph21TerutangSetahun', label: 'PPh 21 Terutang', render: (v) => <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(v)}</span> },
    { key: 'pph21TelahDipotong', label: 'PPh 21 Dipotong', render: (v) => <span className="text-emerald-600 dark:text-emerald-400">{formatCurrency(v)}</span> },
    { key: 'statusPajak', label: 'Status Pajak', render: (v) => v ? <Badge variant={statusPajakVariant[v] || 'default'} size="sm" dot>{v}</Badge> : '-' },
    { key: 'tanggalCetak', label: 'Tanggal Cetak', render: (v) => formatDate(v) },
    {
      key: 'actions', label: 'Aksi', render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            id={`bukti-potong-detail-${row.karyawanId}`}
            onClick={() => openDetail(row)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
            title="Detail"
          >
            <Eye size={14} />
          </button>
          <button
            id={`bukti-potong-download-${row.karyawanId}-${row.tahunPajak}`}
            onClick={() => handleDownload(row.karyawanId, row.tahunPajak)}
            disabled={exporting === `download-${row.karyawanId}-${row.tahunPajak}`}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-emerald-500 transition-colors disabled:opacity-40"
            title="Download PDF"
          >
            {exporting === `download-${row.karyawanId}-${row.tahunPajak}` ? (
              <RotateCcw size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
          </button>
        </div>
      ),
    },
  ];

  const detailFields = [
    { key: 'tahunPajak', label: 'Tahun Pajak' },
    { key: 'namaPerusahaan', label: 'Nama Perusahaan' },
    { key: 'npwpPerusahaan', label: 'NPWP Perusahaan' },
    { key: 'karyawanId', label: 'Karyawan ID' },
    { key: 'namaKaryawan', label: 'Nama Karyawan' },
    { key: 'nip', label: 'NIP' },
    { key: 'npwpKaryawan', label: 'NPWP Karyawan' },
    { key: 'statusPtkp', label: 'Status PTKP' },
    { key: 'jabatan', label: 'Jabatan' },
    { key: 'penghasilanBrutoSetahun', label: 'Penghasilan Bruto Setahun', format: true },
    { key: 'biayaJabatan', label: 'Biaya Jabatan', format: true },
    { key: 'iuranPensiunBpjsPengurang', label: 'Iuran Pensiun/BPJS Pengurang', format: true },
    { key: 'totalPengurang', label: 'Total Pengurang', format: true },
    { key: 'penghasilanNetoSetahun', label: 'Penghasilan Neto Setahun', format: true },
    { key: 'ptkp', label: 'PTKP', format: true },
    { key: 'pkp', label: 'PKP', format: true },
    { key: 'pph21TerutangSetahun', label: 'PPh 21 Terutang Setahun', format: true },
    { key: 'pph21TelahDipotong', label: 'PPh 21 Telah Dipotong', format: true },
    { key: 'statusPajak', label: 'Status Pajak', render: (v) => v ? <Badge variant={statusPajakVariant[v] || 'default'} size="sm" dot>{v}</Badge> : '-' },
    { key: 'tanggalCetak', label: 'Tanggal Cetak', render: (v) => formatDate(v) },
  ];

  const fieldValue = (field, value) => {
    if (value == null || value === '') return '-';
    if (field.render) return field.render(value);
    if (field.format) return formatCurrency(value);
    return value;
  };

  return (
    <div id="page-bukti-potong" className="space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="bukti-potong-header" className="p-3 sm:p-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Bukti Potong 1721-A1</h2>
            <p id="bukti-potong-description" className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-2xl">
              Dokumen pajak tahunan untuk karyawan yang merangkum penghasilan bruto setahun, pengurang, penghasilan neto,
              PTKP, PKP, PPh 21 terutang, dan PPh 21 yang telah dipotong. Digunakan untuk pelaporan pajak pribadi karyawan.
            </p>
          </div>
        </div>

        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col lg:flex-row items-start lg:items-end gap-3">
            <div className="w-full lg:w-auto">
              <label htmlFor="bukti-potong-karyawan-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Karyawan
              </label>
              <select
                id="bukti-potong-karyawan-select"
                value={selectedKaryawanId}
                onChange={(e) => setSelectedKaryawanId(e.target.value)}
                className="w-full lg:w-64 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Pilih Karyawan --</option>
                {loadingKaryawan ? (
                  <option value="" disabled>Memuat...</option>
                ) : karyawanList.length === 0 ? (
                  <option value="" disabled>Belum ada karyawan</option>
                ) : (
                  karyawanList.map((k) => {
                    const id = k.karyawanIdRes || k.karyawanId;
                    const name = k.namaRes || k.namaKaryawan || '-';
                    const nip = k.nipRes || k.nip || '-';
                    return (
                      <option key={id} value={id}>
                        #{id} - {name} ({nip})
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div className="w-full lg:w-auto">
              <label htmlFor="bukti-potong-tahun-input" className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Tahun Pajak
              </label>
              <input
                id="bukti-potong-tahun-input"
                type="number"
                value={tahunPajak}
                onChange={(e) => setTahunPajak(Number(e.target.value))}
                min={2000}
                className="w-full lg:w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="w-full lg:w-auto flex-1">
              <label htmlFor="bukti-potong-keyword-input" className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Keyword
              </label>
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="bukti-potong-keyword-input"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari NIP/nama..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto">
              <Button
                id="bukti-potong-detail-button"
                variant="primary"
                size="xs"
                onClick={handleLihatDetail}
                disabled={!selectedKaryawanId || !tahunPajak || loadingDetail}
                loading={loadingDetail}
              >
                <Eye size={13} /> Lihat Detail
              </Button>
              <Button
                id="bukti-potong-search-button"
                variant="outline"
                size="xs"
                onClick={handleSearch}
                disabled={!tahunPajak || loadingSearch}
                loading={loadingSearch}
              >
                <Search size={13} /> Cari
              </Button>
              <Button
                id="bukti-potong-reset-button"
                variant="outline"
                size="xs"
                onClick={handleReset}
              >
                <RotateCcw size={13} /> Reset
              </Button>
            </div>
          </div>
        </div>

        <div id="bukti-potong-table">
          {loadingSearch ? (
            <div className="p-3">
              <Table columns={columns} data={[]} loading compact stickyFirst fit />
            </div>
          ) : buktiPotongList.length === 0 && errorMessage ? (
            <div id="bukti-potong-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
              <AlertCircle size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">Data tidak ditemukan</p>
              <p className="text-xs mt-1">{errorMessage}</p>
            </div>
          ) : buktiPotongList.length === 0 ? (
            <div id="bukti-potong-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
              <FileText size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">Belum ada data bukti potong</p>
              <p className="text-xs mt-1">Pilih karyawan dan tahun pajak, atau cari berdasarkan tahun</p>
            </div>
          ) : (
            <Table
              columns={columns}
              data={buktiPotongList}
              loading={false}
              emptyMessage=""
              compact
              stickyFirst
              fit
            />
          )}
        </div>
      </Card>

      <Modal
        id="bukti-potong-detail-modal"
        isOpen={detailModalOpen}
        onClose={() => { setDetailModalOpen(false); setSelectedBuktiPotong(null); }}
        title="Detail Bukti Potong 1721-A1"
        size="lg"
      >
        {loadingDetail && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        )}
        {!loadingDetail && !selectedBuktiPotong && (
          <p className="text-center text-gray-400 py-8">Data tidak tersedia</p>
        )}
        {!loadingDetail && selectedBuktiPotong && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {detailFields.map((field) => {
                const value = selectedBuktiPotong[field.key];
                return (
                  <div key={field.key} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{field.label}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white text-right ml-4 max-w-[60%] truncate">
                      {fieldValue(field, value)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                id="bukti-potong-download-button"
                variant="primary"
                size="sm"
                onClick={handleDownloadFromModal}
                disabled={exporting === `download-${selectedBuktiPotong.karyawanId}-${selectedBuktiPotong.tahunPajak}`}
                loading={exporting === `download-${selectedBuktiPotong.karyawanId}-${selectedBuktiPotong.tahunPajak}`}
              >
                <Download size={14} /> Download PDF
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
