export function formatCurrency(value) {
  if (value == null) return 'Rp 0';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function parseNumeric(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  return Number(String(value).replace(/[^0-9\-]/g, '')) || 0;
}

export function validateNominal(value, { label = 'Nominal', required = false, greaterThanZero = false } = {}) {
  const num = typeof value === 'string' ? parseNumeric(value) : value;
  if (required && (!value || value === '' || num === 0)) return `${label} wajib diisi`;
  if (greaterThanZero && num <= 0) return `${label} harus lebih dari 0`;
  if (num < 0) return 'Nominal tidak boleh negatif';
  return null;
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getMonthName(month) {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return months[month - 1] || '-';
}
