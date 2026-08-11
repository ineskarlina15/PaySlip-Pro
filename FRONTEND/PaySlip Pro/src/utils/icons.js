import { LayoutDashboard, Users, User, Receipt, Calendar, FileSpreadsheet, FileText, ScrollText, Mail } from 'lucide-react';

export const iconMap = {
  'layout-dashboard': LayoutDashboard,
  'users': Users,
  'user': User,
  'receipt': Receipt,
  'calendar': Calendar,
  'file-spreadsheet': FileSpreadsheet,
  'file-text': FileText,
  'scroll-text': ScrollText,
  'mail': Mail,
};

export const navigationItems = {
  SUPER_ADMIN: [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { path: '/admin/users', label: 'User Management', icon: 'users' },
    { path: '/admin/karyawan', label: 'Karyawan', icon: 'user' },
    { path: '/admin/komponen-gaji', label: 'Komponen Gaji', icon: 'receipt' },
    { path: '/admin/periode-gaji', label: 'Periode Gaji', icon: 'calendar' },
    { path: '/admin/generate-payroll', label: 'Generate Payroll', icon: 'file-spreadsheet' },
    { path: '/admin/slip-gaji', label: 'Slip Gaji', icon: 'file-text' },
    { path: '/admin/detail-pph21', label: 'Detail PPh 21', icon: 'receipt' },
    { path: '/admin/laporan-penggajian', label: 'Laporan Penggajian', icon: 'file-text' },
    { path: '/admin/rekap-pph21', label: 'Rekap PPh 21', icon: 'receipt' },
    { path: '/admin/bukti-potong', label: 'Bukti Potong 1721-A1', icon: 'scroll-text' },
    { path: '/admin/email-slip-gaji', label: 'Email Slip Gaji', icon: 'mail' },
  ],
  FINANCE: [
    { path: '/finance/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { path: '/finance/karyawan', label: 'Karyawan', icon: 'user' },
    { path: '/finance/komponen-gaji', label: 'Komponen Gaji', icon: 'receipt' },
    { path: '/finance/periode-gaji', label: 'Periode Gaji', icon: 'calendar' },
    { path: '/finance/generate-payroll', label: 'Generate Payroll', icon: 'file-spreadsheet' },
    { path: '/finance/slip-gaji', label: 'Slip Gaji', icon: 'file-text' },
    { path: '/finance/detail-pph21', label: 'Detail PPh 21', icon: 'receipt' },
    { path: '/finance/laporan-penggajian', label: 'Laporan Penggajian', icon: 'file-text' },
    { path: '/finance/rekap-pph21', label: 'Rekap PPh 21', icon: 'receipt' },
    { path: '/finance/bukti-potong', label: 'Bukti Potong 1721-A1', icon: 'scroll-text' },
    { path: '/finance/email-slip-gaji', label: 'Email Slip Gaji', icon: 'mail' },
  ],
  KARYAWAN: [
    { path: '/employee/dashboard', label: 'Dashboard Saya', icon: 'layout-dashboard' },
    { path: '/employee/slip-gaji', label: 'Slip Gaji Saya', icon: 'file-text' },
    { path: '/employee/detail-pph21', label: 'Detail PPh 21 Saya', icon: 'receipt' },
    { path: '/employee/bukti-potong', label: 'Bukti Potong Saya', icon: 'scroll-text' },
    { path: '/employee/profile', label: 'Profil Saya', icon: 'user' },
  ],
};

export const roleStyles = {
  SUPER_ADMIN: { color: 'from-purple-500 to-indigo-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  FINANCE: { color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  KARYAWAN: { color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
};

export const roleLabels = {
  SUPER_ADMIN: { badge: 'purple', label: 'Super Admin' },
  FINANCE: { badge: 'info', label: 'Finance' },
  KARYAWAN: { badge: 'success', label: 'Karyawan' },
};
