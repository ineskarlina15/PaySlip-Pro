import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Shield, Wallet, Receipt, FileText, Users, ChevronLeft, ChevronRight, Star, Mail, Phone, MapPin } from 'lucide-react';
import Button from '../components/ui/Button';
import PaySlipIllustration from '../components/ui/PaySlipIllustration';

const features = [
  { icon: Receipt, title: 'Slip Gaji Otomatis', description: 'Generate slip gaji digital otomatis dengan perhitungan PPh 21 yang akurat sesuai regulasi terbaru.' },
  { icon: FileText, title: 'Laporan Pajak PPh 21', description: 'Rekap PPh 21, bukti potong 1721-A1, dan laporan penggajian siap ekspor ke Excel & PDF.' },
  { icon: Shield, title: 'Multi-Role Access', description: 'Role-based access untuk Admin, Finance, dan Karyawan dengan fitur yang sesuai kebutuhan masing-masing.' },
  { icon: Wallet, title: 'Komponen Gaji Fleksibel', description: 'Atur gaji pokok, tunjangan, bonus, BPJS, dan berbagai komponen gaji dengan mudah.' },
  { icon: Users, title: 'Manajemen Karyawan', description: 'Import data karyawan via Excel, kelola master data dengan upload/download template.' },
  { icon: Sparkles, title: 'Email Slip Gaji', description: 'Kirim slip gaji otomatis ke email karyawan setiap periode dengan jadwal terjadwal.' },
];

const carouselSlides = [
  { id: 'dashboard', variant: 'dashboard', title: 'Dashboard Real-Time', desc: 'Pantau seluruh data penggajian dalam satu dashboard interaktif dengan grafik dan statistik lengkap.' },
  { id: 'slip-gaji', variant: 'slip-gaji', title: 'Slip Gaji Digital', desc: 'Generate dan kirim slip gaji digital ke karyawan dengan perhitungan PPh 21 yang akurat.' },
  { id: 'pph21', variant: 'pph21', title: 'Perhitungan PPh 21', desc: 'Otomatisasi perhitungan PPh 21 dengan metode TER dan progresif sesuai regulasi pajak terbaru.' },
];

const testimonials = [
  { name: 'Budi Santoso', role: 'CEO', company: 'PT. Maju Bersama', text: 'PaySlip Pro sangat membantu tim Finance kami. Perhitungan PPh 21 jadi lebih akurat dan cepat dibanding sistem sebelumnya.' },
  { name: 'Siti Rahmawati', role: 'Finance Director', company: 'CV. Karya Mandiri', text: 'Fitur email slip gaji sangat memudahkan. Karyawan bisa terima slip langsung di email masing-masing tanpa perlu cetak.' },
  { name: 'Andi Pratama', role: 'Founder & CEO', company: 'PT. Teknologi Nusantara', text: 'Integrasi dengan sistem HR kami sangat mulus. Dashboardnya informatif dan fitur multi-role aksesnya sangat membantu.' },
  { name: 'Dewi Lestari', role: 'HR Manager', company: 'PT. Sejahtera Abadi', text: 'Proses generate payroll yang dulunya makan waktu 3 hari, sekarang cuma 30 menit. Sangat efisien!' },
  { name: 'Rudi Hermawan', role: 'CEO', company: 'PT. Cahaya Sukses', text: 'Laporan PPh 21 dan bukti potong 1721-A1 langsung jadi. Tim pajak kami sangat terbantu dengan akurasi perhitungannya.' },
];

function Avatar({ name, className = '' }) {
  const photoUrl = `https://i.pravatar.cc/150?u=${encodeURIComponent(name)}`;
  return (
    <img
      src={photoUrl}
      alt={name}
      className={`w-14 h-14 rounded-xl object-cover shadow-lg ${className}`}
    />
  );
}

function Counter({ end, duration = 2, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) { setCount(end); clearInterval(timer); return; }
      setCount(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <>{count}{suffix}</>;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featureIndex, setFeatureIndex] = useState(0);
  const [testiIndex, setTestiIndex] = useState(0);

  const nextSlide = useCallback(() => setCurrentSlide((p) => (p + 1) % carouselSlides.length), []);
  const prevSlide = useCallback(() => setCurrentSlide((p) => (p - 1 + carouselSlides.length) % carouselSlides.length), []);

  useEffect(() => {
    const t = setInterval(nextSlide, 4000);
    return () => clearInterval(t);
  }, [nextSlide]);

  useEffect(() => {
    const t = setInterval(() => setFeatureIndex((p) => (p + 1) % Math.ceil(features.length / 3)), 3000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTestiIndex((p) => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, []);

  const slide = carouselSlides[currentSlide];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-indigo-500/20">
                PP
              </div>
              <span className="font-bold text-gray-900 dark:text-white text-lg">PaySlip Pro</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login"><Button variant="ghost" size="sm">Masuk</Button></Link>
              <Link to="/register"><Button variant="gradient" size="sm">Daftar</Button></Link>
            </div>
          </div>
        </div>
      </motion.nav>

      <section className="relative overflow-hidden">
        <div className="absolute top-40 left-20 w-96 h-96 bg-indigo-300/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-20 w-[500px] h-[500px] bg-blue-300/10 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 text-center lg:text-left"
            >
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium border border-indigo-200 dark:border-indigo-800 mb-6"
              >
                <Sparkles size={14} />
                Sistem Payroll Modern & Terintegrasi
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight"
              >
                Kelola Payroll & PPh 21
                <span className="block mt-2 bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                  dengan Mudah dan Akurat
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto lg:mx-0"
              >
                Platform payroll all-in-one untuk perusahaan Indonesia. Otomatiskan perhitungan gaji, PPh 21, BPJS, dan kirim slip gaji langsung ke email karyawan.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-col sm:flex-row items-center lg:justify-start gap-4"
              >
                <Button variant="gradient" size="lg" onClick={() => navigate('/register')}>
                  Mulai Gratis <ArrowRight size={18} />
                </Button>
                <Button variant="outline" size="lg" onClick={() => navigate('/login')}>
                  Masuk ke Dashboard
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex-1 w-full max-w-lg"
            >
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.4 }}
                  >
                    <PaySlipIllustration variant={slide.variant} className="scale-100" />
                  </motion.div>
                </AnimatePresence>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <button onClick={prevSlide} className="p-1.5 rounded-full bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400 hover:bg-white shadow-md transition-all">
                    <ChevronLeft size={16} />
                  </button>
                  {carouselSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-6 bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                    />
                  ))}
                  <button onClick={nextSlide} className="p-1.5 rounded-full bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400 hover:bg-white shadow-md transition-all">
                    <ChevronRight size={16} />
                  </button>
                </div>
                <motion.p
                  key={slide.id + '-title'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-sm font-semibold text-gray-900 dark:text-white mt-2"
                >
                  {slide.title}
                </motion.p>
                <motion.p
                  key={slide.id + '-desc'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-xs text-gray-500 dark:text-gray-400 mt-1"
                >
                  {slide.desc}
                </motion.p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { value: 100, suffix: '%', label: 'Akurat PPh 21' },
              { value: 3, suffix: 'x', label: 'Lebih Cepat' },
              { value: 500, suffix: '+', label: 'Perusahaan' },
              { value: 24, suffix: '/7', label: 'Support' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="text-center p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all"
              >
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  <Counter end={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl font-bold text-gray-900 dark:text-white"
            >
              Fitur Unggulan
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-4 text-gray-500 dark:text-gray-400 max-w-xl mx-auto"
            >
              Semua yang Anda butuhkan untuk mengelola payroll perusahaan
            </motion.p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="group p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/20">
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white/50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Apa Kata Klien Kami</h2>
          </div>
          <div className="relative max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={testiIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm text-center"
              >
                <div className="flex justify-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 italic mb-6 leading-relaxed">
                  "{testimonials[testiIndex].text}"
                </p>
                <div className="flex items-center gap-4 justify-center pt-2">
                  <Avatar name={testimonials[testiIndex].name} />
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 dark:text-white">{testimonials[testiIndex].name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{testimonials[testiIndex].role}</p>
                    <p className="text-xs text-indigo-500 font-medium">{testimonials[testiIndex].company}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setTestiIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${idx === testiIndex ? 'w-6 bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-10 bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-700 rounded-3xl shadow-2xl"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Siap Modernisasi Payroll?</h2>
            <p className="text-indigo-100 mb-8 max-w-xl mx-auto">
              Mulai kelola payroll perusahaan dengan lebih efisien. Gratis untuk dicoba!
            </p>
            <Button variant="glass" size="lg" onClick={() => navigate('/register')}>
              Daftar Sekarang <ArrowRight size={18} />
            </Button>
          </motion.div>
        </div>
      </section>

      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">PP</div>
                <span className="text-lg font-bold text-white">PaySlip Pro</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Solusi payroll digital terpercaya untuk perusahaan Indonesia. Kelola penggajian, PPh 21, dan slip gaji dengan mudah, cepat, dan akurat.
              </p>
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-indigo-600 flex items-center justify-center transition-colors" aria-label="LinkedIn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-indigo-600 flex items-center justify-center transition-colors" aria-label="Instagram">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-indigo-600 flex items-center justify-center transition-colors" aria-label="Facebook">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Fitur</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Slip Gaji Digital</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Perhitungan PPh 21</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Laporan Penggajian</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Email Slip Gaji</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Manajemen Karyawan</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Perusahaan</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Tentang Kami</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Karir</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Kebijakan Privasi</a></li>
                <li><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Syarat & Ketentuan</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Kontak</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <MapPin size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-gray-400">Jl. Dakota No. 80A, Kota Bandung 10220</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={16} className="text-indigo-400 shrink-0" />
                  <a href="tel:+62211234567" className="text-sm text-gray-400 hover:text-white transition-colors">(021) 123-4567</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={16} className="text-indigo-400 shrink-0" />
                  <a href="mailto:hello@payslippro.com" className="text-sm text-gray-400 hover:text-white transition-colors">hello@payslippro.com</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} PaySlip Pro. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Kebijakan Privasi</a>
              <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Syarat & Ketentuan</a>
              <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Cookie</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
