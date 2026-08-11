import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Wallet, Receipt, TrendingUp } from 'lucide-react';
import Card from '../../components/ui/Card';
import { CardSkeleton, ChartSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatCurrency } from '../../utils/formatters';
import { getKaryawan } from '../../api/karyawan';
import { getSlipGaji } from '../../api/slipGaji';

function StatCard({ icon, label, value, sub, trend, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-6 relative overflow-hidden"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-[0.06] rounded-bl-full`} />
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {sub && <p className="text-xs text-gray-400 dark:text-gray-500">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1">
          <TrendingUp size={14} className={trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'} />
          <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>{trend}</span>
          <span className="text-xs text-gray-400 ml-1">dari bulan lalu</span>
        </div>
      )}
    </motion.div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-3">
        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{label}</p>
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

const bulanNama = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const toNumber = (value) => {
  if (value == null || value === '') return 0;
  if (typeof value === 'number') return value;
  return Number(value) || 0;
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [karyawan, setKaryawan] = useState([]);
  const [slipGaji, setSlipGaji] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [k, s] = await Promise.all([
        getKaryawan(),
        getSlipGaji({}).catch(() => ({ data: [] })),
      ]);
      setKaryawan(k.data || []);
      setSlipGaji(s.data || []);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalKaryawan = karyawan.length;
  const activeKaryawan = karyawan.filter((k) => k.isActiveRes !== false).length;
  const totalSlip = slipGaji.length;
  const totalTakeHomePay = slipGaji.reduce((sum, s) => sum + toNumber(s.takeHomePayRes ?? s.takeHomePay), 0);
  const totalPph21 = slipGaji.reduce((sum, s) => sum + toNumber(s.pph21Res ?? s.pph21), 0);

  const chartData = bulanNama.map((name, i) => { //bulanNama.map buat data untuk 12 bulan
    const month = i + 1; //bulan ke-1 sampai 12
    const total = slipGaji 
      .filter((s) => toNumber(s.bulanRes ?? s.bulan) === month) //slipGaji.filter(...) mengambil slip gaji yang bulan-nya sama dengan bulan yang sedang diprose
      .reduce((sum, s) => sum + toNumber(s.takeHomePayRes ?? s.takeHomePay), 0); //.reduce(...) menjumlahkan nilai takeHomePay dari slip-slip tersebut.
    return { name, value: total || 0 };
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <ChartSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Users className="w-5 h-5 text-white" />} label="Total Karyawan" value={totalKaryawan} sub={`${activeKaryawan} aktif`} color="from-indigo-500 to-blue-500" />
        <StatCard icon={<Wallet className="w-5 h-5 text-white" />} label="Total Take Home Pay" value={formatCurrency(totalTakeHomePay)} color="from-emerald-500 to-teal-500" />
        <StatCard icon={<Receipt className="w-5 h-5 text-white" />} label="Total PPh 21" value={formatCurrency(totalPph21)} color="from-amber-500 to-orange-500" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-white" />} label="Total Slip Gaji" value={totalSlip} color="from-purple-500 to-pink-500" />
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Grafik Take Home Pay</h3>
        <div className="h-72 min-w-0">
            <ResponsiveContainer width="100%" height={288}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
