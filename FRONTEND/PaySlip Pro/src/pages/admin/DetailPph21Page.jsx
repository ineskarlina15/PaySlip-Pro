import { useState, useEffect, useCallback } from 'react';
import { Eye, RefreshCw, FileText, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { getDetailPph21, getDetailPph21ById } from '../../api/detailPph21';
import { getAllSlipGaji } from '../../api/slipGaji';
import { formatCurrency, getMonthName } from '../../utils/formatters';

const jenisBadge = {
  TER: { variant: 'info', label: 'TER' },
  PROGRESIF: { variant: 'purple', label: 'Progresif' },
};

const kategoriTerBadge = {
  A: { variant: 'success', label: 'A' },
  B: { variant: 'warning', label: 'B' },
  C: { variant: 'danger', label: 'C' },
};

export default function DetailPph21Page() {
  const [slipGajiList, setSlipGajiList] = useState([]);
  const [selectedSlipGajiId, setSelectedSlipGajiId] = useState('');
  const [data, setData] = useState([]);
  const [loadingSlip, setLoadingSlip] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('');
  const [filterKategori, setFilterKategori] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const val = (row, key) => {
    const v = row[key];
    if (v != null) return v;
    const fb = key.replace(/Res$/, '');
    if (fb !== key) return row[fb];
    return undefined;
  };

  useEffect(() => {
    const fetchSlipGaji = async () => {
      setLoadingSlip(true);
      try {
        const res = await getAllSlipGaji();
        setSlipGajiList(res.data || []);
      } catch (err) {
        if (err.response?.status === 401) { window.location.href = '/login'; return; }
        toast.error('Gagal memuat daftar slip gaji');
      } finally { setLoadingSlip(false); }
    };
    fetchSlipGaji();
  }, []);

  useEffect(() => {
    if (!selectedSlipGajiId) {
      setData([]);
      return;
    }
    const fetchDetail = async () => {
      setLoadingDetail(true);
      try {
        const res = await getDetailPph21(Number(selectedSlipGajiId));
        const body = res;
        const raw = Array.isArray(body) ? body : (body?.data);
        const list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
        const items = list.map((item, i) => ({ ...item, _no: i + 1 }));
        setData(items);
      } catch (err) {
        if (err.response?.status === 401) { window.location.href = '/login'; return; }
        toast.error(err.response?.data?.message || 'Gagal memuat detail PPh21');
        setData([]);
      } finally { setLoadingDetail(false); }
    };
    fetchDetail();
  }, [selectedSlipGajiId]);

  const handleRefresh = async () => {
    if (!selectedSlipGajiId) return;
    setRefreshing(true);
    try {
      const res = await getDetailPph21(Number(selectedSlipGajiId));
      const body = res;
      const raw = Array.isArray(body) ? body : (body?.data);
      const list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
      const items = list.map((item, i) => ({ ...item, _no: i + 1 }));
      setData(items);
      toast.success('Data diperbarui');
    } catch {
      toast.error('Gagal memperbarui data');
    } finally { setRefreshing(false); }
  };

  const openDetail = async (row) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      const id = row.detailPph21IdRes || row.detailPph21Id;
      const res = await getDetailPph21ById(id);
      setSelectedDetail(res.data || res);
    } catch {
      setSelectedDetail(row);
    } finally { setDetailLoading(false); }
  };

  const renderTarif = (v, row) => {
    const jenis = val(row, 'jenisPerhitunganRes');
    const tarif = val(row, 'tarifPph21Res');
    if (jenis === 'PROGRESIF' && (tarif == null || tarif === 0)) {
      return <span className="text-purple-600 dark:text-purple-400 font-medium">Progresif Pasal 17</span>;
    }
    if (jenis === 'TER' && tarif == null) {
      return <span className="text-blue-600 dark:text-blue-400 font-medium">Berdasarkan tabel TER</span>;
    }
    return tarif != null ? `${tarif}%` : '-';
  };

  const filtered = data.filter((d) => {
    const q = search.toLowerCase();
    const nama = (val(d, 'namaKaryawanRes') || '').toLowerCase();
    const slipId = String(val(d, 'slipGajiIdRes') || '');
    const jenis = (val(d, 'jenisPerhitunganRes') || '').toLowerCase();
    const kategori = (val(d, 'kategoriTerRes') || '').toLowerCase();
    const matchSearch = !search || nama.includes(q) || slipId.includes(q) || kategori.includes(q) || jenis.includes(q);
    const matchJenis = !filterJenis || val(d, 'jenisPerhitunganRes') === filterJenis;
    const matchKategori = !filterKategori || val(d, 'kategoriTerRes') === filterKategori;
    return matchSearch && matchJenis && matchKategori;
  });

  const columns = [
    { key: 'detailPph21IdRes', label: 'ID', sortable: true, render: (v, row) => val(row, 'detailPph21IdRes') },
    { key: '_no', label: 'No' },
    { key: 'slipGajiIdRes', label: 'Slip Gaji ID', render: (v, row) => val(row, 'slipGajiIdRes') },
    { key: 'namaKaryawanRes', label: 'Karyawan', render: (v, row) => val(row, 'namaKaryawanRes') || val(row, 'namaRes') || '-' },
    { key: 'periode', label: 'Periode', render: (_, row) => {
      const bulan = val(row, 'bulanRes');
      const tahun = val(row, 'tahunRes');
      return bulan && tahun ? `${getMonthName(bulan)} ${tahun}` : '-';
    }},
    { key: 'jenisPerhitunganRes', label: 'Jenis', render: (v, row) => {
      const b = jenisBadge[val(row, 'jenisPerhitunganRes')] || { variant: 'default', label: v };
      return <Badge variant={b.variant} size="sm">{b.label}</Badge>;
    }},
    { key: 'kategoriTerRes', label: 'Kategori TER', render: (v, row) => {
      const b = kategoriTerBadge[val(row, 'kategoriTerRes')] || { variant: 'default', label: val(row, 'kategoriTerRes') || '-' };
      return <Badge variant={b.variant} size="sm">{b.label}</Badge>;
    }},
    { key: 'tarifPph21Res', label: 'Tarif', render: renderTarif },
    { key: 'penghasilanBrutoRes', label: 'Bruto', render: (v, row) => formatCurrency(val(row, 'penghasilanBrutoRes')) },
    { key: 'penghasilanNetoRes', label: 'Neto', render: (v, row) => formatCurrency(val(row, 'penghasilanNetoRes')) },
    { key: 'ptkpRes', label: 'PTKP', render: (v, row) => formatCurrency(val(row, 'ptkpRes')) },
    { key: 'pkpRes', label: 'PKP', render: (v, row) => formatCurrency(val(row, 'pkpRes')) },
    { key: 'pph21Res', label: 'PPh21', render: (v, row) => (
      <span className="text-red-600 dark:text-red-400 font-medium">{formatCurrency(val(row, 'pph21Res'))}</span>
    )},
    {
      key: 'actions', label: 'Aksi', render: (_, row) => (
        <button
          onClick={() => openDetail(row)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-indigo-500 transition-colors"
          title="Detail"
        >
          <Eye size={14} />
        </button>
      ),
    },
  ];

  return (
    <div id="page-detail-pph21" className="min-w-0 space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="detail-pph21-header" className="p-3 sm:p-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Detail PPh21</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Lihat rincian perhitungan pajak PPh21 berdasarkan slip gaji, termasuk kategori TER, tarif pajak, PKP, dan nilai PPh21 yang dipotong atau ditanggung.
            </p>
          </div>
        </div>

        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <label htmlFor="slip-gaji-select" className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">
              Pilih Slip Gaji
            </label>
            <select
              id="slip-gaji-select"
              value={selectedSlipGajiId}
              onChange={(e) => setSelectedSlipGajiId(e.target.value)}
              className="w-full sm:w-96 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">-- Pilih Slip Gaji --</option>
              {loadingSlip ? (
                <option value="" disabled>Memuat...</option>
              ) : slipGajiList.length === 0 ? (
                <option value="" disabled>Belum ada slip gaji</option>
              ) : (
                slipGajiList.map((s) => {
                  const id = s.slipGajiIdRes || s.slipGajiId;
                  return (
                    <option key={id} value={id}>
                      #{id} - {s.namaKaryawanRes || s.namaRes || '-'} ({s.nipRes || '-'}) - {getMonthName(s.bulanRes || s.bulan)} {s.tahunRes || s.tahun}
                    </option>
                  );
                })
              )}
            </select>
          </div>
        </div>

        {selectedSlipGajiId && (
          <div id="detail-pph21-toolbar" className="p-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="detail-pph21-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari karyawan, slip ID, kategori, jenis..."
                className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <select
                id="detail-pph21-filter-jenis"
                value={filterJenis}
                onChange={(e) => setFilterJenis(e.target.value)}
                className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">Semua Jenis</option>
                <option value="TER">TER</option>
                <option value="PROGRESIF">Progresif</option>
              </select>
              <select
                id="detail-pph21-filter-kategori"
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-36 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">Semua Kategori</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
              <Button
                id="detail-pph21-refresh"
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                loading={refreshing}
              >
                <RefreshCw size={14} /> Refresh
              </Button>
            </div>
          </div>
        )}

        <div id="detail-pph21-table">
          {!selectedSlipGajiId ? (
            <div className="text-center py-14 text-gray-400 dark:text-gray-500">
              <FileText size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">Pilih slip gaji untuk melihat detail PPh21</p>
              <p className="text-xs mt-1">Data akan muncul setelah Anda memilih slip gaji dari dropdown di atas</p>
            </div>
          ) : loadingDetail ? (
            <Table columns={columns} data={[]} loading compact stickyFirst fit />
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 text-gray-400 dark:text-gray-500">
              <AlertCircle size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">Detail PPh21 belum tersedia</p>
              <p className="text-xs mt-1">Generate payroll terlebih dahulu untuk melihat detail PPh21</p>
            </div>
          ) : (
            <Table
              columns={columns}
              data={filtered}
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
        id="detail-pph21-modal"
        isOpen={detailModalOpen}
        onClose={() => { setDetailModalOpen(false); setSelectedDetail(null); }}
        title="Detail Perhitungan PPh21"
        size="lg"
      >
        {detailLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        )}
        {!detailLoading && !selectedDetail && (
          <p className="text-center text-gray-400 py-8">Data tidak tersedia</p>
        )}
        {!detailLoading && selectedDetail && (() => {
          const d = selectedDetail;
          const nama = val(d, 'namaKaryawanRes') || val(d, 'namaRes') || '-';
          const bulan = val(d, 'bulanRes');
          const tahun = val(d, 'tahunRes');
          const periode = bulan && tahun ? `${getMonthName(bulan)} ${tahun}` : '-';
          const jenis = val(d, 'jenisPerhitunganRes') || '-';
          const jb = jenisBadge[jenis] || { variant: 'default', label: jenis };
          const kategori = val(d, 'kategoriTerRes') || '-';
          const kb = kategoriTerBadge[kategori] || { variant: 'default', label: kategori };
          const tarif = val(d, 'tarifPph21Res');
          const catatan = jenis === 'TER'
            ? 'Tarif berasal dari tabel TER berdasarkan kategori TER karyawan dan penghasilan bruto bulanan.'
            : jenis === 'PROGRESIF'
              ? 'Perhitungan menggunakan tarif progresif Pasal 17 berdasarkan PKP tahunan. Tarif ditampilkan sebagai Progresif Pasal 17 karena menggunakan beberapa lapisan tarif.'
              : null;

          return (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                    {nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{nama}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Periode: {periode}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={jb.variant} size="sm">{jb.label}</Badge>
                    <Badge variant={kb.variant} size="sm">{kategori}</Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Slip Gaji ID</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{val(d, 'slipGajiIdRes') || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Penghasilan Bruto</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(val(d, 'penghasilanBrutoRes'))}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Penghasilan Neto</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(val(d, 'penghasilanNetoRes'))}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">PTKP</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(val(d, 'ptkpRes'))}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">PKP</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(val(d, 'pkpRes'))}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Tarif</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {jenis === 'PROGRESIF' && (tarif == null || tarif === 0) ? (
                        <span className="text-purple-600 dark:text-purple-400">Progresif Pasal 17</span>
                      ) : jenis === 'TER' && tarif == null ? (
                        <span className="text-blue-600 dark:text-blue-400">Berdasarkan tabel TER</span>
                      ) : (
                        tarif != null ? `${tarif}%` : '-'
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">PPh21</span>
                    <span className="text-sm font-semibold text-red-600 dark:text-red-400">{formatCurrency(val(d, 'pph21Res'))}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Take Home Pay</span>
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(val(d, 'takeHomePayRes'))}</span>
                  </div>
                </div>
              </div>

              {catatan && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-1">Catatan Perhitungan</h4>
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">{catatan}</p>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
