import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Breadcrumb from './Breadcrumb';
import { SidebarProvider, useSidebar } from '../../context/SidebarContext';

export default function EmployeeLayout() {
  return (
    <SidebarProvider>
      <EmployeeLayoutContent />
    </SidebarProvider>
  );
}

function EmployeeLayoutContent() {
  const location = useLocation();
  const { collapsed } = useSidebar();

  return (
    <div className="flex min-h-screen w-full max-w-full min-w-0 overflow-x-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className={`min-w-0 max-w-full flex-1 flex flex-col transition-all duration-300 ${collapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        <Navbar title="Karyawan" />
        <main className="flex-1 w-full max-w-full min-w-0 overflow-x-hidden px-4 pb-4 pt-20 lg:px-6 lg:pb-6">
          <Breadcrumb />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="min-w-0 max-w-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
