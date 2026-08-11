import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, BadgeCheck, Camera, Building, FileText, Fingerprint, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { getKaryawanByUserId } from '../../api/karyawan';
import { formatDate } from '../../utils/formatters';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: 'easeOut' } },
};

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3 w-16 rounded" />
          <div className="skeleton h-4 w-28 rounded" />
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon: Icon, id }) {
  return (
    <div id={id} className="flex items-center gap-3 py-1.5">
      {Icon && <Icon size={14} className="text-gray-400 shrink-0" />}
      <div className="flex items-center justify-between flex-1 min-w-0 gap-2">
        <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
        <span className="text-sm font-semibold text-gray-900 dark:text-white text-right truncate">{value}</span>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, children }) {
  return (
    <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-1.5">
      {Icon && <Icon size={13} />} {children}
    </h4>
  );
}

function getStoredUsername() {
  try {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.username || null;
    }
  } catch { /* ignore */ }
  return null;
}

export default function MyProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [usernameFallback] = useState(() => getStoredUsername());
  const loadedUserRef = useRef(null);

  const [accountProfile, setAccountProfile] = useState(null);
  const [karyawanProfile, setKaryawanProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileDetailUnavailable, setProfileDetailUnavailable] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchData = useCallback(async () => {
    const profileData = user || (() => {
      try {
        return JSON.parse(localStorage.getItem('user') || 'null');
      } catch {
        return null;
      }
    })();

    const userId = profileData?.userId || profileData?.id;
    if (!profileData || !userId) {
      setLoading(false);
      setErrorMessage('Profil akun tidak ditemukan. Silakan login ulang.');
      return;
    }

    if (loadedUserRef.current === userId) return;
    loadedUserRef.current = userId;

    setLoading(true);
    setErrorMessage('');
    setProfileDetailUnavailable(false);
    try {
      setAccountProfile(profileData);

      if (profileData?.role !== 'KARYAWAN') {
        setErrorMessage('Akses ditolak. Halaman ini hanya untuk karyawan.');
        setLoading(false);
        return;
      }

      try {
        let karyawanId = profileData?.karyawanId || user?.karyawanId;
        let karyawanData = null;

        if (karyawanId) {
          karyawanData = { karyawanIdRes: karyawanId };
        } else {
          const cacheKey = `karyawan-profile-user-${userId}`;
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            karyawanData = JSON.parse(cached);
          } else {
            try {
              const res = await getKaryawanByUserId(userId);
              karyawanData = res?.data || null;
              if (karyawanData) sessionStorage.setItem(cacheKey, JSON.stringify(karyawanData));
            } catch {}
          }
        }

        setKaryawanProfile(karyawanData || null);
        if (!karyawanData) setProfileDetailUnavailable(true);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/login');
          return;
        }
        const msg = err.response?.data?.message || 'Gagal memuat detail karyawan';
        toast.error(msg);
      }
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/login'); return; }
      const msg = err.response?.data?.message || 'Gagal memuat profil';
      setErrorMessage(msg);
      toast.error(msg);
    } finally { setLoading(false); }
  }, [user, logout, navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const initials = useMemo(() => {
    const name = karyawanProfile?.namaRes || user?.username || usernameFallback || accountProfile?.email || 'U';
    return name
      .split(' ')
      .map((w) => w.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }, [user, accountProfile, karyawanProfile]);

  const displayName = useMemo(() => {
    return user?.username || usernameFallback || accountProfile?.email?.split('@')[0] || 'User';
  }, [user, accountProfile]);

  const infoCards = useMemo(() => [
    {
      icon: User,
      label: 'User ID',
      value: accountProfile?.userId ?? user?.userId ?? '-',
      gradient: 'from-indigo-500 to-blue-600',
      shadow: 'shadow-indigo-500/20',
      id: 'my-profile-user-id',
    },
    {
      icon: Mail,
      label: 'Email',
      value: accountProfile?.email || user?.email || '-',
      gradient: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/20',
      id: 'my-profile-email',
    },
    {
      icon: Shield,
      label: 'Role',
      value: <Badge variant="success" dot size="md">Karyawan</Badge>,
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/20',
      id: 'my-profile-role',
    },
    {
      icon: Calendar,
      label: 'Member Sejak',
      value: karyawanProfile?.tanggalMasukRes
        ? formatDate(karyawanProfile.tanggalMasukRes)
        : '-',
      gradient: 'from-purple-500 to-pink-600',
      shadow: 'shadow-purple-500/20',
    },
  ], [user, accountProfile, karyawanProfile]);

  return (
    <motion.div
      id="page-my-profile"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-5"
    >

      <motion.div
        id="my-profile-header"
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-br from-indigo-500/10 via-white to-transparent dark:from-indigo-950/30 dark:via-gray-800/50 dark:to-transparent rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6"
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-indigo-400/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative shrink-0 group">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <span className="text-2xl sm:text-3xl font-bold text-white tracking-wide">{initials}</span>
            </div>
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-default">
              <Camera size={20} className="text-white" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                {karyawanProfile?.namaRes || displayName}
              </h1>
              <Badge variant="success" dot size="sm">Karyawan</Badge>
            </div>
            <p id="my-profile-description" className="text-sm text-gray-500 dark:text-gray-400">
              {accountProfile?.email || user?.email || '-'}
              {karyawanProfile?.nipRes && (
                <span className="hidden sm:inline mx-1.5 text-gray-300 dark:text-gray-600">|</span>
              )}
              {karyawanProfile?.nipRes && (
                <span className="text-gray-400 dark:text-gray-500">NIP: {karyawanProfile.nipRes}</span>
              )}
            </p>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <>
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse space-y-3">
              <div className="skeleton h-4 w-40 rounded" />
              <div className="skeleton h-8 w-full rounded-lg" />
              <div className="skeleton h-8 w-full rounded-lg" />
              <div className="skeleton h-8 w-full rounded-lg" />
            </div>
          </motion.div>
        </>
      ) : errorMessage ? (
        <motion.div id="my-profile-empty-state" variants={itemVariants}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 sm:p-10">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <User size={28} className="text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Data Tidak Tersedia</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-sm">{errorMessage}</p>
            </div>
          </div>
        </motion.div>
      ) : (
        <>
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {infoCards.map((card) => (
              <div
                key={card.label}
                id={card.id}
                className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-md ${card.shadow} group-hover:scale-110 transition-transform shrink-0`}>
                    <card.icon size={18} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">{card.value}</div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card padding={false}>
              <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
                <div className="p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Informasi Lengkap</h3>
                </div>
              </div>

              <div id="my-profile-account-section" className="p-4 sm:p-5 border-b border-gray-200 dark:border-gray-700">
                <SectionHeader icon={Shield}>Informasi Akun</SectionHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                  <InfoRow id="my-profile-user-id" label="User ID" value={accountProfile?.userId ?? user?.userId ?? '-'} icon={Fingerprint} />
                  <InfoRow label="Username" value={user?.username || usernameFallback || '-'} icon={User} />
                  <InfoRow id="my-profile-email" label="Email" value={accountProfile?.email || user?.email || '-'} icon={Mail} />
                  <InfoRow id="my-profile-role" label="Role" value={<Badge variant="success" dot size="sm">Karyawan</Badge>} icon={Shield} />
                </div>
              </div>

              {profileDetailUnavailable && (
                <div id="my-profile-data-unavailable" className="mx-4 sm:mx-5 mb-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">Data Karyawan Tidak Tersedia</p>
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                        Informasi akun tersedia. Detail data karyawan lengkap memerlukan endpoint profil karyawan khusus dari backend.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {karyawanProfile && (
                <div id="my-profile-employee-section" className="p-4 sm:p-5">
                  <SectionHeader icon={User}>Data Karyawan</SectionHeader>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                    <InfoRow id="my-profile-karyawan-id" label="Karyawan ID" value={karyawanProfile.karyawanIdRes} icon={Fingerprint} />
                    <InfoRow id="my-profile-nip" label="NIP" value={karyawanProfile.nipRes || '-'} />
                    <InfoRow id="my-profile-nama" label="Nama" value={karyawanProfile.namaRes || '-'} icon={User} />
                    <InfoRow id="my-profile-jabatan" label="Jabatan" value={karyawanProfile.jabatanRes || '-'} icon={Building} />
                    <InfoRow label="Email Karyawan" value={karyawanProfile.emailRes || '-'} icon={Mail} />
                    <InfoRow
                      label="NPWP"
                      value={karyawanProfile.punyaNpwpRes !== false ? (karyawanProfile.npwpRes || '-') : 'Tidak punya NPWP'}
                      icon={FileText}
                    />
                    <InfoRow label="Tanggal Masuk" value={karyawanProfile.tanggalMasukRes ? formatDate(karyawanProfile.tanggalMasukRes) : '-'} icon={Calendar} />
                    <InfoRow
                      id="my-profile-ptkp"
                      label="Status PTKP"
                      value={
                        karyawanProfile.kodePtkpRes ? (
                          <Badge variant="info" dot size="sm">
                            {karyawanProfile.kodePtkpRes}
                            {karyawanProfile.kategoriPtkpRes ? ` (${karyawanProfile.kategoriPtkpRes})` : ''}
                          </Badge>
                        ) : '-'
                      }
                    />
                    <InfoRow
                      label="Status Karyawan"
                      value={
                        <Badge
                          variant={karyawanProfile.statusKaryawanRes === 'TETAP' ? 'success' : 'warning'}
                          dot
                          size="sm"
                        >
                          {karyawanProfile.statusKaryawanRes || '-'}
                        </Badge>
                      }
                      icon={BadgeCheck}
                    />
                    <InfoRow
                      label="Status Akun"
                      value={
                        <Badge variant={karyawanProfile.isActiveRes ? 'success' : 'danger'} dot size="sm">
                          {karyawanProfile.isActiveRes ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      }
                    />
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
