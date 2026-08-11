import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const FinanceLayout = lazy(() => import('./components/layout/FinanceLayout'));
const EmployeeLayout = lazy(() => import('./components/layout/EmployeeLayout'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const KaryawanPage = lazy(() => import('./pages/admin/KaryawanPage'));
const KomponenGajiPage = lazy(() => import('./pages/admin/KomponenGajiPage'));
const PeriodeGajiPage = lazy(() => import('./pages/admin/PeriodeGajiPage'));
const GeneratePayrollPage = lazy(() => import('./pages/admin/GeneratePayrollPage'));
const SlipGajiPage = lazy(() => import('./pages/admin/SlipGajiPage'));
const DetailPph21Page = lazy(() => import('./pages/admin/DetailPph21Page'));
const LaporanPenggajianPage = lazy(() => import('./pages/admin/LaporanPenggajianPage'));
const RekapPph21Page = lazy(() => import('./pages/admin/RekapPph21Page'));
const BuktiPotongPage = lazy(() => import('./pages/admin/BuktiPotongPage'));
const EmailSlipGajiPage = lazy(() => import('./pages/admin/EmailSlipGajiPage'));

const FinanceDashboard = lazy(() => import('./pages/finance/FinanceDashboard'));

const EmployeeDashboard = lazy(() => import('./pages/employee/EmployeeDashboard'));
const MySlipGajiPage = lazy(() => import('./pages/employee/MySlipGajiPage'));
const MyDetailPph21Page = lazy(() => import('./pages/employee/MyDetailPph21Page'));
const MyBuktiPotongPage = lazy(() => import('./pages/employee/MyBuktiPotongPage'));
const MyProfilePage = lazy(() => import('./pages/employee/MyProfilePage'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Memuat...</p>
      </div>
    </div>
  );
}

function SuspenseWrapper({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px' },
        }}
      />
      <BrowserRouter>
        <SuspenseWrapper>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/admin" element={<ProtectedRoute roles={['SUPER_ADMIN']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagementPage />} />
              <Route path="karyawan" element={<KaryawanPage />} />
              <Route path="komponen-gaji" element={<KomponenGajiPage />} />
              <Route path="periode-gaji" element={<PeriodeGajiPage />} />
              <Route path="generate-payroll" element={<GeneratePayrollPage />} />
              <Route path="slip-gaji" element={<SlipGajiPage />} />
              <Route path="detail-pph21" element={<DetailPph21Page />} />
              <Route path="laporan-penggajian" element={<LaporanPenggajianPage />} />
              <Route path="rekap-pph21" element={<RekapPph21Page />} />
              <Route path="bukti-potong" element={<BuktiPotongPage />} />
              <Route path="email-slip-gaji" element={<EmailSlipGajiPage />} />
            </Route>

            <Route path="/finance" element={<ProtectedRoute roles={['FINANCE']}><FinanceLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<FinanceDashboard />} />
              <Route path="karyawan" element={<KaryawanPage />} />
              <Route path="komponen-gaji" element={<KomponenGajiPage />} />
              <Route path="periode-gaji" element={<PeriodeGajiPage />} />
              <Route path="generate-payroll" element={<GeneratePayrollPage />} />
              <Route path="slip-gaji" element={<SlipGajiPage />} />
              <Route path="detail-pph21" element={<DetailPph21Page />} />
              <Route path="laporan-penggajian" element={<LaporanPenggajianPage />} />
              <Route path="rekap-pph21" element={<RekapPph21Page />} />
              <Route path="bukti-potong" element={<BuktiPotongPage />} />
              <Route path="email-slip-gaji" element={<EmailSlipGajiPage />} />
            </Route>

            <Route path="/employee" element={<ProtectedRoute roles={['KARYAWAN']}><EmployeeLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<EmployeeDashboard />} />
              <Route path="slip-gaji" element={<MySlipGajiPage />} />
              <Route path="detail-pph21" element={<MyDetailPph21Page />} />
              <Route path="bukti-potong" element={<MyBuktiPotongPage />} />
              <Route path="profile" element={<MyProfilePage />} />
            </Route>

            <Route path="*" element={<div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950"><div className="text-center"><h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">404</h1><p className="text-gray-500">Halaman tidak ditemukan</p></div></div>} />
          </Routes>
        </SuspenseWrapper>
      </BrowserRouter>
    </AuthProvider>
  );
}
