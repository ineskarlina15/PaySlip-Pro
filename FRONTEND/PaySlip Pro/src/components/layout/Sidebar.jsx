import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogOut, Menu, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { navigationItems, roleStyles, iconMap } from '../../utils/icons';

function SidebarContent() {
  const { user, logout } = useAuth();
  const { collapsed, toggleCollapse, closeMobile } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role;
  const items = navigationItems[role] || [];
  const styles = roleStyles[role] || roleStyles.KARYAWAN;

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-800">
        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${styles.color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
          {collapsed ? 'PP' : 'PP'}
        </div>
        {!collapsed && <span className="text-white font-bold text-sm tracking-tight">PaySlip Pro</span>}
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); closeMobile(); }}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative
                ${active ? 'bg-gradient-to-r from-indigo-600/30 to-purple-600/20 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30'}
              `}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600/20 to-purple-600/10 border border-indigo-500/20"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <div className={`relative z-10 w-5 h-5 flex items-center justify-center ${active ? 'text-indigo-400' : 'text-gray-400 group-hover:text-gray-200'}`}>
                {(() => { const Icon = iconMap[item.icon] || UserIcon; return <Icon size={18} />; })()}
              </div>
              {!collapsed && <span className="relative z-10">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="px-2 py-3 border-t border-gray-700/30">
        <button
          onClick={() => { logout(); closeMobile(); }}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={18} />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>

      <button
        onClick={toggleCollapse}
        className="hidden lg:flex items-center justify-center h-10 border-t border-gray-800 text-gray-500 hover:text-gray-300 transition-colors"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Sidebar() {
  const { collapsed, mobileOpen } = useSidebar();

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-50 w-[260px] lg:hidden flex flex-col"
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      <aside className={`
        hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 bg-gray-900 border-r border-gray-800
        transition-all duration-300
        ${collapsed ? 'w-16' : 'w-60'}
      `}>
        <SidebarContent />
      </aside>
    </>
  );
}
