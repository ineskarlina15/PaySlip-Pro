import { useState, useEffect, useCallback } from 'react';
import { Search, Download, RotateCcw, X, Users, Wallet, ArrowUpRight, ArrowDownRight, Receipt, FileText, AlertCircle, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { getPeriodeGaji } from '../../api/periodeGaji';
import { getLaporanPenggajian, exportLaporanExcel, exportLaporanPdf } from '../../api/laporan';
import { formatCurrency, getMonthName } from '../../utils/formatters';

const statusVariant = {
  AKTIF: 'success',
  DITUTUP: 'danger',
  default: 'default',
};

const summaryConfig = [
  { key: 'totalKaryawan', label: 'Total Karyawan', icon: Users, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  { key: 'totalGajiPokok', label: 'Total Gaji Pokok', icon: Wallet, format: true, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { key: 'totalTunjangan', label: 'Total Tunjangan', icon: ArrowUpRight, format: true, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { key: 'totalBonus', label: 'Total Bonus', icon: ArrowUpRight, format: true, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  { key: 'totalPenghasilanBruto', label: 'Total Penghasilan Bruto', icon: Receipt, format: true, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  { key: 'totalBpjsKesehatan', label: 'Total BPJS Kesehatan', icon: ArrowDownRight, format: true, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20' },
  { key: 'totalBpjsKetenagakerjaan', label: 'Total BPJS Ketenagakerjaan', icon: ArrowDownRight, format: true, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  { key: 'totalPph21', label: 'Total PPh 21', icon: ArrowDownRight, format: true, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
  { key: 'totalTakeHomePay', label: 'Total Take Home Pay', icon: Wallet, format: true, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { key: 'totalBebanPerusahaan', label: 'Total Beban Perusahaan', icon: Receipt, format: true, color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800/50' },
];

export default function LaporanPenggajianPage() {
  const [periodeList, setPeriodeList] = useState([]);
  const [selectedPeriodeId, setSelectedPeriodeId] = useState('');
  const [keyword, setKeyword] = useState('');
  const [laporan, setLaporan] = useState(null);
  const [loadingPeriode, setLoadingPeriode] = useState(true);
  const [loadingLaporan, setLoadingLaporan] = useState(false);
  const [exporting, setExporting] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchPeriode = async () => {
      setLoadingPeriode(true);
      try {
        const res = await getPeriodeGaji();
        setPeriodeList(res.data || []);
      } catch (err) {
        if (err.response?.status === 401) { window.location.href = '/login'; return; }
        toast.error('Gagal memuat daftar periode');
      } finally { setLoadingPeriode(false); }
    };
    fetchPeriode();
  }, []);

  const fetchLaporan = useCallback(async (id, kw) => {
    if (!id) return;
    setLoadingLaporan(true);
    setErrorMessage('');
    try {
      const params = kw ? { keyword: kw } : {};
      const res = await getLaporanPenggajian(Number(id), params);
      if (res?.data) {
        setLaporan(res.data);
      } else {
        setLaporan(null);
        setErrorMessage(res?.message || 'Data laporan tidak tersedia');
      }
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      const msg = err.response?.data?.message || 'Gagal memuat laporan';
      setErrorMessage(msg);
      setLaporan(null);
      toast.error(msg);
    } finally { setLoadingLaporan(false); }
  }, []);

  useEffect(() => {
    fetchLaporan(selectedPeriodeId, '');
  }, [selectedPeriodeId, fetchLaporan]);

  const handleSearch = (e) => {
    e?.preventDefault();
    if (!selectedPeriodeId) return;
    fetchLaporan(selectedPeriodeId, keyword);
  };

  const handleReset = () => {
    setKeyword('');
    if (selectedPeriodeId) {
      fetchLaporan(selectedPeriodeId, '');
    }
  };

  const handleExport = async (type) => {
    if (!selectedPeriodeId || !laporan) return;
    setExporting(type);
    try {
      const fn = type === 'pdf' ? exportLaporanPdf : exportLaporanExcel;
      const res = await fn(Number(selectedPeriodeId));
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-penggajian-${selectedPeriodeId}.${type === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`Laporan berhasil di-export sebagai ${type.toUpperCase()}`);
    } catch {
      toast.error(`Gagal export ${type.toUpperCase()}`);
    } finally { setExporting(null); }
  };

  const detailData = laporan?.detail || [];
  const chartData = detailData.map((d) => ({
    name: d.namaKaryawan || '-',
    takeHomePay: d.takeHomePay || 0,
    pph21: d.pph21 || 0,
  }));

  const selectedPeriodInfo = periodeList.find(
    (p) => (p.periodeIdRes || p.periodeId) === Number(selectedPeriodeId)
  );

  const columns = [
    { key: 'compositeId', label: 'ID', render: (_, row) => `${laporan?.periodeId || ''}-${row.no}` },
    { key: 'no', label: 'No' },
    { key: 'nip', label: 'NIP' },
    { key: 'namaKaryawan', label: 'Nama Karyawan' },
    { key: 'jabatan', label: 'Jabatan' },
    { key: 'statusPtkp', label: 'Status PTKP' },
    { key: 'metodePajak', label: 'Metode Pajak' },
    { key: 'gajiPokok', label: 'Gaji Pokok', render: (v) => formatCurrency(v) },
    { key: 'totalTunjangan', label: 'Tunjangan', render: (v) => formatCurrency(v) },
    { key: 'bonus', label: 'Bonus', render: (v) => formatCurrency(v) },
    { key: 'bruto', label: 'Bruto', render: (v) => formatCurrency(v) },
    { key: 'totalPotongan', label: 'Total Potongan', render: (v) => <span className="text-red-600 dark:text-red-400">{formatCurrency(v)}</span> },
    { key: 'pph21', label: 'PPh 21', render: (v) => <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(v)}</span> },
    { key: 'takeHomePay', label: 'Take Home Pay', render: (v) => <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(v)}</span> },
  ];

  return (
    <div id="page-laporan-penggajian" className="space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="laporan-penggajian-header" className="p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Laporan Penggajian</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Ringkasan penggajian karyawan per periode, termasuk total gaji, potongan, dan take home pay
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                id="laporan-penggajian-export-excel-button"
                variant="outline"
                size="xs"
                onClick={() => handleExport('excel')}
                disabled={!selectedPeriodeId || !laporan || exporting !== null}
                loading={exporting === 'excel'}
              >
                <Download size={13} /> Excel
              </Button>
              <Button
                id="laporan-penggajian-export-pdf-button"
                variant="outline"
                size="xs"
                onClick={() => handleExport('pdf')}
                disabled={!selectedPeriodeId || !laporan || exporting !== null}
                loading={exporting === 'pdf'}
              >
                <Download size={13} /> PDF
              </Button>
            </div>
          </div>
        </div>

        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <div className="flex-1 w-full sm:w-auto">
              <label htmlFor="laporan-penggajian-periode-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Periode Gaji
              </label>
              <select
                id="laporan-penggajian-periode-select"
                value={selectedPeriodeId}
                onChange={(e) => { setSelectedPeriodeId(e.target.value); setKeyword(''); }}
                className="w-full sm:w-72 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Pilih Periode --</option>
                {loadingPeriode ? (
                  <option value="" disabled>Memuat...</option>
                ) : periodeList.length === 0 ? (
                  <option value="" disabled>Belum ada periode</option>
                ) : (
                  periodeList.map((p) => {
                    const id = p.periodeIdRes || p.periodeId;
                    const month = p.bulanRes || p.bulan;
                    const year = p.tahunRes || p.tahun;
                    const status = p.statusRes || p.status;
                    return (
                      <option key={id} value={id}>
                        #{id} - {getMonthName(month)} {year}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="laporan-penggajian-keyword-input"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari NIP/nama/jabatan..."
                  className="w-full sm:w-52 pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <Button
                id="laporan-penggajian-search-button"
                type="submit"
                variant="primary"
                size="xs"
                disabled={!selectedPeriodeId}
              >
                <Search size={13} /> Cari
              </Button>
              <Button
                id="laporan-penggajian-reset-button"
                type="button"
                variant="outline"
                size="xs"
                onClick={handleReset}
                disabled={!selectedPeriodeId}
              >
                <RotateCcw size={13} /> Reset
              </Button>
            </form>
          </div>
        </div>

        {!selectedPeriodeId ? (
          <div id="laporan-penggajian-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
            <FileText size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">Pilih periode untuk melihat laporan penggajian</p>
            <p className="text-xs mt-1">Data ringkasan dan detail penggajian akan muncul setelah periode dipilih</p>
          </div>
        ) : loadingLaporan ? (
          <div className="p-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                  <div className="skeleton h-3 w-16 mb-2 rounded" />
                  <div className="skeleton h-5 w-24 rounded" />
                </div>
              ))}
            </div>
            <Table columns={columns} data={[]} loading compact stickyFirst fit />
          </div>
        ) : errorMessage && !laporan ? (
          <div id="laporan-penggajian-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
            <AlertCircle size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">Data belum tersedia</p>
            <p className="text-xs mt-1">{errorMessage}</p>
          </div>
        ) : laporan ? (
          <>
            <div id="laporan-penggajian-summary" className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 size={15} className="text-indigo-500" />
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Ringkasan {getMonthName(laporan.bulan)} {laporan.tahun}
                </h3>
                {selectedPeriodInfo && (
                  <Badge variant={statusVariant[selectedPeriodInfo.statusRes || selectedPeriodInfo.status] || 'default'} size="sm" dot>
                    {selectedPeriodInfo.statusRes || selectedPeriodInfo.status || '-'}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {summaryConfig.map((item) => {
                  const Icon = item.icon;
                  const value = laporan[item.key];
                  return (
                    <div key={item.key} className={`${item.bg} rounded-xl p-3 border border-gray-200/50 dark:border-gray-700/50`}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Icon size={13} className={item.color} />
                        <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{item.label}</span>
                      </div>
                      <p className={`text-sm sm:text-base font-bold ${item.color}`}>
                        {item.format ? formatCurrency(value) : (value ?? '-')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div id="laporan-penggajian-table">
              {detailData.length === 0 ? (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500">
                  <Users size={36} className="mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-medium">Tidak ada data karyawan</p>
                  <p className="text-xs mt-1">Data slip gaji pada periode ini belum tersedia</p>
                </div>
              ) : (
                <Table
                  columns={columns}
                  data={detailData}
                  loading={false}
                  emptyMessage=""
                  compact
                  stickyFirst
                  fit
                />
              )}
            </div>
          </>
        ) : null}
      </Card>

      {chartData.length > 0 && (
        <Card className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <BarChart3 size={15} className="text-indigo-500" />
            Grafik Penggajian
          </h3>
          <div className="h-72 min-h-72 min-w-0">
            <ResponsiveContainer width="100%" height={288}>
              <BarChart data={chartData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `Rp${(v / 1000000).toFixed(1)}jt`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 600, fontSize: 12 }}
                  formatter={(v) => [formatCurrency(v)]}
                />
                <Bar dataKey="takeHomePay" fill="#6366f1" name="Take Home Pay" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pph21" fill="#ef4444" name="PPh 21" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
}
