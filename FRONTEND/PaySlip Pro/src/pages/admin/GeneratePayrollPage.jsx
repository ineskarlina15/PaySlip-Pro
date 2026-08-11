import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getKaryawan } from '../../api/karyawan';
import { getPeriodeGaji } from '../../api/periodeGaji';
import { getKomponenGaji } from '../../api/komponenGaji';
import { generatePayroll } from '../../api/payroll';
import { getMonthName, formatCurrency } from '../../utils/formatters';

const steps = ['Pilih Karyawan', 'Pilih Periode', 'Review & Generate'];

const resultFields = [
  { key: 'slipGajiIdRes', label: 'Slip Gaji ID' },
  { key: 'karyawanIdRes', label: 'Karyawan ID' },
  { key: 'namaKaryawanRes', label: 'Nama Karyawan' },
  { key: 'nipRes', label: 'NIP' },
  { key: 'periodeIdRes', label: 'Periode ID' },
  { key: 'bulanRes', label: 'Bulan', render: (v) => getMonthName(v) },
  { key: 'tahunRes', label: 'Tahun' },
  { key: 'gajiPokokRes', label: 'Gaji Pokok', format: true },
  { key: 'tunjanganRes', label: 'Tunjangan', format: true },
  { key: 'bonusRes', label: 'Bonus', format: true },
  { key: 'gajiBrutoRes', label: 'Gaji Bruto', format: true },
  { key: 'pengurangPajakRes', label: 'Pengurang Pajak', format: true },
  { key: 'penghasilanNetoRes', label: 'Penghasilan Neto', format: true },
  { key: 'kategoriTerRes', label: 'Kategori TER' },
  { key: 'jenisPerhitunganRes', label: 'Jenis Perhitungan' },
  { key: 'tarifPph21Res', label: 'Tarif PPh 21', render: (v) => `${v || 0}%` },
  { key: 'ptkpRes', label: 'PTKP', format: true },
  { key: 'pkpRes', label: 'PKP', format: true },
  { key: 'pph21Res', label: 'PPh 21', format: true, highlight: true },
  { key: 'takeHomePayRes', label: 'Take Home Pay', format: true, highlight: true },
  { key: 'totalBebanPerusahaanRes', label: 'Total Beban Perusahaan', format: true },
];

export default function GeneratePayrollPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [karyawan, setKaryawan] = useState([]);
  const [periode, setPeriode] = useState([]);
  const [komponenGaji, setKomponenGaji] = useState([]);
  const [selectedKaryawan, setSelectedKaryawan] = useState(null);
  const [selectedPeriode, setSelectedPeriode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        const [k, p, kg] = await Promise.all([
          getKaryawan(),
          getPeriodeGaji(),
          getKomponenGaji().catch(() => ({ data: [] })),
        ]);
        setKaryawan(k.data || []);
        setPeriode(p.data || []);
        setKomponenGaji(kg.data || []);
      } catch (err) {
        if (err.response?.status === 401) {
          window.location.href = '/login';
          return;
        }
        toast.error('Gagal memuat data');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const hasKomponenGaji = (karyawanId) =>
    komponenGaji.some((kg) => Number(kg.karyawanIdRes) === Number(karyawanId));

  const handleGenerate = async () => {
    if (!selectedKaryawan || !selectedPeriode) return;

    if (!hasKomponenGaji(selectedKaryawan.karyawanIdRes)) {
      toast.error('Karyawan ini belum memiliki komponen gaji. Tambahkan komponen gaji terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await generatePayroll({
        karyawanIdReq: Number(selectedKaryawan.karyawanIdRes),
        periodeIdReq: Number(selectedPeriode.periodeIdRes || selectedPeriode.periodeId),
      });
      setResult(res.data);
      toast.success('Payroll berhasil digenerate!');
      setCurrentStep(3);
    } catch (err) {
      if (err.response?.status === 401) {
        window.location.href = '/login';
        return;
      }
      const msg = err.response?.data?.message || err.response?.data?.msg || 'Gagal generate payroll';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setSelectedKaryawan(null);
    setSelectedPeriode(null);
    setResult(null);
  };

  const renderValue = (field, value) => {
    if (field.render) return field.render(value);
    if (field.format) return formatCurrency(value);
    return value ?? '-';
  };

  if (loading) {
    return (
      <div id="page-generate-payroll" className="max-w-3xl mx-auto">
        <Card>
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-indigo-500" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div id="page-generate-payroll" className="max-w-3xl mx-auto space-y-6">
      <Card padding={false}>
        <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div id="generate-payroll-header" className="p-3 sm:p-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Generate Payroll</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Generate slip gaji karyawan per periode</p>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-6">
            {steps.map((label, idx) => (
              <div key={idx} className="flex items-center gap-2 flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 shrink-0 ${
                    idx <= currentStep
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200 dark:shadow-indigo-900'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                  }`}
                >
                  {idx < currentStep ? <Check size={14} /> : idx + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block truncate ${
                  idx <= currentStep
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}>
                  {label}
                </span>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 rounded-full ${
                    idx < currentStep
                      ? 'bg-indigo-500'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Pilih Karyawan</h3>
                  <span className="text-xs text-gray-400">{karyawan.filter((k) => k.isActiveRes !== false).length} aktif</span>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                  {karyawan
                    .filter((k) => k.isActiveRes !== false)
                    .sort((a, b) => (a.namaRes || '').localeCompare(b.namaRes || ''))
                    .map((k) => {
                      const isSelected = selectedKaryawan?.karyawanIdRes === k.karyawanIdRes;
                      const hasKG = hasKomponenGaji(k.karyawanIdRes);
                      return (
                        <button
                          key={k.karyawanIdRes}
                          onClick={() => { setSelectedKaryawan(k); setCurrentStep(1); }}
                          disabled={!hasKG}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 ring-1 ring-indigo-200 dark:ring-indigo-800'
                              : hasKG
                                ? 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                                : 'border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/30 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className={`text-sm font-semibold truncate ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-900 dark:text-white'}`}>
                                {k.namaRes}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {k.nipRes} — {k.jabatanRes}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 ml-3">
                              <span className="text-[10px] text-gray-400 font-mono">#{k.karyawanIdRes}</span>
                              {!hasKG && (
                                <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full whitespace-nowrap">
                                  No Komponen
                                </span>
                              )}
                              {isSelected && <Check size={14} className="text-indigo-600 shrink-0" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Pilih Periode Gaji</h3>
                  <button
                    onClick={() => setCurrentStep(0)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    Kembali
                  </button>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {periode
                    .filter((p) => {
                      const s = (p.statusRes || p.status || '').toUpperCase();
                      return s === 'AKTIF' || s === 'OPEN';
                    })
                    .map((p) => {
                      const pId = p.periodeIdRes || p.periodeId;
                      const isSelected = selectedPeriode && (selectedPeriode.periodeIdRes || selectedPeriode.periodeId) === pId;
                      return (
                        <button
                          key={pId}
                          onClick={() => { setSelectedPeriode(p); setCurrentStep(2); }}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 ring-1 ring-indigo-200 dark:ring-indigo-800'
                              : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className={`text-sm font-semibold ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-900 dark:text-white'}`}>
                                {getMonthName(p.bulanRes || p.bulan)} {p.tahunRes || p.tahun}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Status: {(p.statusRes || p.status || '-')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-gray-400 font-mono">#{pId}</span>
                              {isSelected && <Check size={14} className="text-indigo-600 shrink-0" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Review & Generate</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700 space-y-2">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Karyawan</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedKaryawan?.namaRes}</p>
                    <p className="text-xs text-gray-500">{selectedKaryawan?.nipRes} — {selectedKaryawan?.jabatanRes}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700 space-y-2">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Periode</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {getMonthName(selectedPeriode?.bulanRes || selectedPeriode?.bulan)} {selectedPeriode?.tahunRes || selectedPeriode?.tahun}
                    </p>
                    <p className="text-xs text-gray-500">Status: {selectedPeriode?.statusRes || selectedPeriode?.status}</p>
                  </div>
                </div>

                {!hasKomponenGaji(selectedKaryawan?.karyawanIdRes) && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                    <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">
                      Karyawan ini belum memiliki komponen gaji. Tambahkan komponen gaji terlebih dahulu.
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(1)}
                    className="w-full sm:w-auto"
                  >
                    Kembali
                  </Button>
                  <Button
                    id="generate-payroll-submit-button"
                    variant="gradient"
                    className="flex-1"
                    onClick={handleGenerate}
                    loading={submitting}
                    disabled={submitting || !hasKomponenGaji(selectedKaryawan?.karyawanIdRes)}
                  >
                    {submitting ? 'Generating...' : 'Generate Payroll'}
                  </Button>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && result && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center py-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-3">
                    <Check size={28} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">Payroll Berhasil Digenerate!</h3>
                </div>

                <div id="generate-payroll-result-panel" className="bg-gray-50 dark:bg-gray-800/30 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="px-4 py-3 bg-white/50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Detail Slip Gaji</p>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {resultFields.map((field) => {
                      const value = result[field.key];
                      const display = renderValue(field, value);
                      const isHighlight = field.highlight;
                      return (
                        <div
                          key={field.key}
                          className={`flex items-center justify-between py-1.5 ${
                            isHighlight
                              ? 'sm:col-span-2 bg-indigo-50/50 dark:bg-indigo-900/10 -mx-4 px-4 py-3 rounded-lg border border-indigo-100 dark:border-indigo-900/30'
                              : ''
                          }`}
                        >
                          <span className={`text-sm ${isHighlight ? 'font-semibold text-indigo-700 dark:text-indigo-300' : 'text-gray-500 dark:text-gray-400'}`}>
                            {field.label}
                          </span>
                          <span className={`text-sm text-right ${isHighlight ? 'font-bold text-indigo-700 dark:text-indigo-300' : 'font-semibold text-gray-900 dark:text-white'}`}>
                            {isHighlight ? formatCurrency(value) : display}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    id="generate-payroll-slip-id"
                    variant="outline"
                    onClick={() => {
                      const id = result.slipGajiIdRes;
                      if (id) {
                        navigator.clipboard?.writeText(String(id));
                        toast.success('ID Slip Gaji disalin');
                      }
                    }}
                    className="w-full sm:w-auto text-xs"
                  >
                    Salin ID Slip Gaji
                  </Button>
                  <Button
                    id="generate-payroll-take-home-pay"
                    variant="outline"
                    onClick={reset}
                    className="w-full sm:w-auto"
                  >
                    Generate Lagi
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}
