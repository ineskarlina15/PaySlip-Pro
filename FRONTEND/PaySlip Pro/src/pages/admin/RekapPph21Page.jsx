import { useState, useEffect, useCallback } from 'react';
import { Search, Download, RotateCcw, Users, Wallet, ArrowUpRight, ArrowDownRight, Receipt, FileText, AlertCircle, BarChart3, Percent, Calculator } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { getPeriodeGaji } from '../../api/periodeGaji';
import { getRekapPph21, exportRekapPph21Excel, exportRekapPph21Pdf } from '../../api/laporan';
import { formatCurrency, getMonthName } from '../../utils/formatters';

const statusVariant = {
  AKTIF: 'success',
  DITUTUP: 'danger',
  default: 'default',
};

const metodeVariant = {
  GROSS: 'indigo',
  NET: 'purple',
  GROSS_UP: 'warning',
  default: 'default',
};

const summaryConfig = [
  { key: 'totalKaryawan', label: 'Total Karyawan', icon: Users, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  { key: 'totalBruto', label: 'Total Bruto', icon: Wallet, format: true, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  { key: 'totalPph21', label: 'Total PPh 21', icon: Calculator, format: true, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
  { key: 'totalPph21DitanggungKaryawan', label: 'PPh 21 Dipotong Karyawan', icon: ArrowDownRight, format: true, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20' },
  { key: 'totalPph21DitanggungPerusahaan', label: 'PPh 21 Ditanggung Perusahaan', icon: ArrowUpRight, format: true, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { key: 'totalTunjanganPajakGrossUp', label: 'Tunjangan Pajak Gross Up', icon: Receipt, format: true, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
];

export default function RekapPph21Page() {
  const [periodeList, setPeriodeList] = useState([]);
  const [selectedPeriodeId, setSelectedPeriodeId] = useState('');
  const [keyword, setKeyword] = useState('');
  const [rekapPph21, setRekapPph21] = useState(null);
  const [loadingPeriode, setLoadingPeriode] = useState(true);
  const [loadingRekap, setLoadingRekap] = useState(false);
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

  const fetchRekap = useCallback(async (id, kw) => {
    if (!id) return;
    setLoadingRekap(true);
    setErrorMessage('');
    try {
      const params = kw ? { keyword: kw } : {};
      const res = await getRekapPph21(Number(id), params);
      if (res?.data) {
        setRekapPph21(res.data);
      } else {
        setRekapPph21(null);
        setErrorMessage(res?.message || 'Data rekap tidak tersedia');
      }
    } catch (err) {
      if (err.response?.status === 401) { window.location.href = '/login'; return; }
      const msg = err.response?.data?.message || 'Gagal memuat rekap PPh 21';
      setErrorMessage(msg);
      setRekapPph21(null);
      toast.error(msg);
    } finally { setLoadingRekap(false); }
  }, []);

  useEffect(() => {
    fetchRekap(selectedPeriodeId, '');
  }, [selectedPeriodeId, fetchRekap]);

  const handleSearch = (e) => {
    e?.preventDefault();
    if (!selectedPeriodeId) return;
    fetchRekap(selectedPeriodeId, keyword);
  };

  const handleReset = () => {
    setKeyword('');
    if (selectedPeriodeId) {
      fetchRekap(selectedPeriodeId, '');
    }
  };

  const handleExport = async (type) => {
    if (!selectedPeriodeId || !rekapPph21) return;
    setExporting(type);
    try {
      const fn = type === 'pdf' ? exportRekapPph21Pdf : exportRekapPph21Excel;
      const res = await fn(Number(selectedPeriodeId));
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rekap-pph21-${selectedPeriodeId}.${type === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`Rekap berhasil di-export sebagai ${type.toUpperCase()}`);
    } catch {
      toast.error(`Gagal export ${type.toUpperCase()}`);
    } finally { setExporting(null); }
  };

  const detailData = rekapPph21?.detail || [];
  const chartData = detailData.map((d) => ({
    name: d.namaKaryawan || '-',
    pph21: d.pph21 || 0,
    pph21Dipotong: d.pph21Dipotong || 0,
    pph21DitanggungPerusahaan: d.pph21DitanggungPerusahaan || 0,
  }));

  const selectedPeriodInfo = periodeList.find(
    (p) => (p.periodeIdRes || p.periodeId) === Number(selectedPeriodeId)
  );

  const columns = [
    { key: 'compositeId', label: 'ID', render: (_, row) => `${rekapPph21?.periodeId || ''}-${row.no}` },
    { key: 'no', label: 'No' },
    { key: 'nip', label: 'NIP' },
    { key: 'namaKaryawan', label: 'Nama Karyawan' },
    { key: 'statusPtkp', label: 'Status PTKP' },
    { key: 'kategoriTer', label: 'Kategori TER', render: (v) => v ? <Badge variant="indigo" size="sm">{v}</Badge> : '-' },
    { key: 'metodePajak', label: 'Metode Pajak', render: (v) => v ? <Badge variant={metodeVariant[v] || 'default'} size="sm">{v}</Badge> : '-' },
    { key: 'penghasilanBruto', label: 'Penghasilan Bruto', render: (v) => formatCurrency(v) },
    { key: 'tarifTer', label: 'Tarif TER', render: (v) => v != null ? `${v}%` : '-' },
    { key: 'pph21', label: 'PPh 21', render: (v) => <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(v)}</span> },
    { key: 'tunjanganPajak', label: 'Tunjangan Pajak', render: (v) => formatCurrency(v) },
    { key: 'pph21Dipotong', label: 'PPh 21 Dipotong', render: (v) => <span className="text-rose-600 dark:text-rose-400">{formatCurrency(v)}</span> },
    { key: 'pph21DitanggungPerusahaan', label: 'PPh 21 Ditanggung Perusahaan', render: (v) => <span className="text-blue-600 dark:text-blue-400">{formatCurrency(v)}</span> },
  ];

  return (
    <div id="page-rekap-pph21" className="space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="rekap-pph21-header" className="p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Rekap PPh 21 Bulanan</h2>
              <p id="rekap-pph21-description" className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-2xl">
                Rekap PPh 21 Bulanan membantu finance memantau pajak penghasilan karyawan dalam satu periode payroll,
                termasuk total bruto, total PPh 21, pajak yang dipotong dari karyawan, pajak yang ditanggung perusahaan,
                dan tunjangan pajak gross up.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                id="rekap-pph21-export-excel-button"
                variant="outline"
                size="xs"
                onClick={() => handleExport('excel')}
                disabled={!selectedPeriodeId || !rekapPph21 || exporting !== null}
                loading={exporting === 'excel'}
              >
                <Download size={13} /> Excel
              </Button>
              <Button
                id="rekap-pph21-export-pdf-button"
                variant="outline"
                size="xs"
                onClick={() => handleExport('pdf')}
                disabled={!selectedPeriodeId || !rekapPph21 || exporting !== null}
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
              <label htmlFor="rekap-pph21-periode-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Periode Gaji
              </label>
              <select
                id="rekap-pph21-periode-select"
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
                  id="rekap-pph21-keyword-input"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari NIP/nama..."
                  className="w-full sm:w-52 pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <Button
                id="rekap-pph21-search-button"
                type="submit"
                variant="primary"
                size="xs"
                disabled={!selectedPeriodeId}
              >
                <Search size={13} /> Cari
              </Button>
              <Button
                id="rekap-pph21-reset-button"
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
          <div id="rekap-pph21-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
            <FileText size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">Pilih periode untuk melihat rekap PPh 21</p>
            <p className="text-xs mt-1">Data rekap PPh 21 akan muncul setelah periode dipilih</p>
          </div>
        ) : loadingRekap ? (
          <div className="p-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                  <div className="skeleton h-3 w-16 mb-2 rounded" />
                  <div className="skeleton h-5 w-24 rounded" />
                </div>
              ))}
            </div>
            <Table columns={columns} data={[]} loading compact stickyFirst fit />
          </div>
        ) : errorMessage && !rekapPph21 ? (
          <div id="rekap-pph21-empty-state" className="text-center py-14 text-gray-400 dark:text-gray-500">
            <AlertCircle size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">Data belum tersedia</p>
            <p className="text-xs mt-1">{errorMessage}</p>
          </div>
        ) : rekapPph21 ? (
          <>
            <div id="rekap-pph21-summary" className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 size={15} className="text-indigo-500" />
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Ringkasan {getMonthName(rekapPph21.bulan)} {rekapPph21.tahun}
                </h3>
                {selectedPeriodInfo && (
                  <Badge variant={statusVariant[selectedPeriodInfo.statusRes || selectedPeriodInfo.status] || 'default'} size="sm" dot>
                    {selectedPeriodInfo.statusRes || selectedPeriodInfo.status || '-'}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {summaryConfig.map((item) => {
                  const Icon = item.icon;
                  const value = rekapPph21[item.key];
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

            <div id="rekap-pph21-table">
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
            Grafik PPh 21 per Karyawan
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
                <Bar dataKey="pph21" fill="#ef4444" name="PPh 21" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pph21Dipotong" fill="#f59e0b" name="PPh 21 Dipotong" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pph21DitanggungPerusahaan" fill="#6366f1" name="PPh 21 Ditanggung Perusahaan" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
}
