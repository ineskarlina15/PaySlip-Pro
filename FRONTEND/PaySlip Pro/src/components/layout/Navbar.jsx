import { useState, useEffect, useCallback } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { roleStyles } from '../../utils/icons';

//userDarkMode untu mengatur status tema
function useDarkMode() {
  const [dark, setDark] = useState(() => { //menyimpan apakah tema sedang dark atau light
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem('theme'); //render pertama kode akan memeriksa
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => { //akan berjalan setiap kali status dark berubah.
    const root = document.documentElement;
    dark ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const toggle = useCallback(() => setDark((prev) => !prev), []); //untuk membalik tema dari gelap ke terang, dan sebaliknya

  return { dark, toggle };
}

function ThemeToggle() {
  const { dark, toggle } = useDarkMode();
  return (
    <button
      onClick={toggle}
      className="p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
      title={dark ? 'Mode Terang' : 'Mode Gelap'}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default function Navbar({ title }) {
  const { user } = useAuth();
  const { collapsed, openMobile } = useSidebar();
  const styles = roleStyles[user?.role] || roleStyles.KARYAWAN;

  return (
    <header className={`
      fixed top-0 left-0 right-0 z-20
      bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700
      transition-all duration-300
      ${collapsed ? 'lg:left-16' : 'lg:left-60'}
    `}>
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        <div className="flex items-center gap-3">
          <button
            onClick={openMobile}
            className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
            <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${styles.color} flex items-center justify-center text-white text-[10px] font-bold`}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{user?.username || 'User'}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-tight">{user?.role || '-'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
