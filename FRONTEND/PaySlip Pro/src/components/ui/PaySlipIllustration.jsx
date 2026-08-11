import { motion } from 'framer-motion';

function FloatingIcon({ icon, className, delay = 0, duration = 3 }) {
  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ y: 0 }}
      animate={{ y: [-6, 6, -6] }}
      transition={{ repeat: Infinity, duration, ease: 'easeInOut', delay }}
    >
      {icon}
    </motion.div>
  );
}

export function DashboardIllustration({ className = '' }) {
  return (
    <div className={`relative w-full max-w-[500px] mx-auto ${className}`}>
      <FloatingIcon
        icon={
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" />
          </svg>
        }
        className="-top-4 right-8"
        delay={0}
        duration={3.5}
      />
      <FloatingIcon
        icon={
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        }
        className="bottom-12 -left-3"
        delay={1}
        duration={4}
      />
      <FloatingIcon
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        }
        className="top-1/3 -right-2"
        delay={2}
        duration={3.2}
      />

      <svg viewBox="0 0 500 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
        <rect x="0" y="0" width="500" height="380" rx="20" className="fill-indigo-900/60" />
        
        <rect x="20" y="16" width="140" height="28" rx="8" className="fill-white/10" />
        <rect x="20" y="22" width="80" height="16" rx="4" className="fill-indigo-400/40" />
        
        <rect x="180" y="16" width="90" height="28" rx="8" className="fill-white/10" />
        <rect x="188" y="22" width="50" height="16" rx="4" className="fill-emerald-400/40" />

        <rect x="460" y="16" width="28" height="28" rx="8" className="fill-white/10" />
        <circle cx="474" cy="30" r="6" className="fill-indigo-400/60" />

        {/* Stat Cards */}
        <rect x="20" y="60" width="140" height="80" rx="12" className="fill-white/8" />
        <rect x="36" y="76" width="40" height="16" rx="4" className="fill-indigo-400/40" />
        <rect x="36" y="98" width="70" height="24" rx="4" className="fill-white/70" />
        <rect x="120" y="80" width="28" height="28" rx="8" className="fill-indigo-500/50" />
        <rect x="127" y="87" width="14" height="14" rx="3" className="fill-indigo-300/50" />

        <rect x="175" y="60" width="140" height="80" rx="12" className="fill-white/8" />
        <rect x="191" y="76" width="50" height="16" rx="4" className="fill-emerald-400/40" />
        <rect x="191" y="98" width="70" height="24" rx="4" className="fill-white/70" />
        <rect x="275" y="80" width="28" height="28" rx="8" className="fill-emerald-500/50" />
        <rect x="282" y="87" width="14" height="14" rx="3" className="fill-emerald-300/50" />

        <rect x="330" y="60" width="150" height="80" rx="12" className="fill-white/8" />
        <rect x="346" y="76" width="40" height="16" rx="4" className="fill-amber-400/40" />
        <rect x="346" y="98" width="70" height="24" rx="4" className="fill-white/70" />
        <rect x="440" y="80" width="28" height="28" rx="8" className="fill-amber-500/50" />

        {/* Bar Chart */}
        <rect x="20" y="155" width="290" height="170" rx="12" className="fill-white/8" />
        <rect x="36" y="171" width="120" height="14" rx="4" className="fill-white/40" />
        <motion.rect
          x="56" y="260" width="24" height="48" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 48, y: 260 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        <motion.rect
          x="92" y="240" width="24" height="68" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 68, y: 240 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        />
        <motion.rect
          x="128" y="220" width="24" height="88" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 88, y: 220 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        />
        <motion.rect
          x="164" y="200" width="24" height="108" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 108, y: 200 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        />
        <motion.rect
          x="200" y="230" width="24" height="78" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 78, y: 230 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        />
        <motion.rect
          x="236" y="210" width="24" height="98" rx="4" className="fill-indigo-500/70"
          initial={{ height: 0, y: 308 }}
          animate={{ height: 98, y: 210 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        />
        <rect x="46" y="300" width="220" height="1" className="fill-white/10" />
        <rect x="46" y="310" width="220" height="1" className="fill-white/5" />

        {/* Right Panel */}
        <rect x="322" y="155" width="160" height="170" rx="12" className="fill-white/8" />
        <rect x="338" y="171" width="100" height="14" rx="4" className="fill-white/40" />
        <rect x="338" y="195" width="128" height="40" rx="8" className="fill-white/10" />
        <rect x="350" y="205" width="50" height="10" rx="3" className="fill-white/30" />
        <rect x="350" y="219" width="80" height="8" rx="3" className="fill-white/15" />
        <rect x="338" y="245" width="128" height="40" rx="8" className="fill-white/10" />
        <rect x="350" y="255" width="50" height="10" rx="3" className="fill-white/30" />
        <rect x="350" y="269" width="80" height="8" rx="3" className="fill-white/15" />
        <rect x="338" y="295" width="128" height="40" rx="8" className="fill-white/10" />
        <rect x="350" y="305" width="50" height="10" rx="3" className="fill-white/30" />
        <rect x="350" y="319" width="80" height="8" rx="3" className="fill-white/15" />
      </svg>
    </div>
  );
}

export function SlipGajiIllustration({ className = '' }) {
  return (
    <div className={`relative w-full max-w-[500px] mx-auto ${className}`}>
      <FloatingIcon
        icon={
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
          </svg>
        }
        className="-top-3 right-10"
        delay={0}
        duration={3}
      />
      <FloatingIcon
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2" /><path d="M6 12h12" /><path d="M6 8h12" />
          </svg>
        }
        className="bottom-16 -left-2"
        delay={1.5}
        duration={3.8}
      />
      <FloatingIcon
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" x2="4" y1="22" y2="15" />
          </svg>
        }
        className="top-1/4 -right-4"
        delay={0.8}
        duration={4.2}
      />

      <svg viewBox="0 0 500 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
        <rect x="0" y="0" width="500" height="380" rx="20" className="fill-indigo-900/60" />

        {/* Slip Gaji Document */}
        <rect x="40" y="20" width="420" height="340" rx="16" className="fill-white/10" />
        <rect x="40" y="20" width="420" height="50" rx="16" className="fill-white/15" />
        <rect x="180" y="34" width="140" height="22" rx="6" className="fill-white/30" />

        {/* Employee Info */}
        <rect x="60" y="90" width="80" height="12" rx="4" className="fill-white/20" />
        <rect x="60" y="106" width="120" height="14" rx="4" className="fill-white/50" />
        <rect x="250" y="90" width="60" height="12" rx="4" className="fill-white/20" />
        <rect x="250" y="106" width="100" height="14" rx="4" className="fill-white/50" />
        <rect x="380" y="90" width="50" height="12" rx="4" className="fill-white/20" />
        <rect x="380" y="106" width="60" height="14" rx="4" className="fill-white/50" />

        <rect x="60" y="140" width="380" height="1" className="fill-white/10" />

        {/* Salary Components */}
        <rect x="60" y="160" width="160" height="12" rx="4" className="fill-white/20" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x="60" y={186 + i * 32} width="180" height="24" rx="6" className="fill-white/8" />
            <rect x="72" y={192 + i * 32} width="100" height="12" rx="3" className="fill-white/25" />
            <rect x={340 + (i % 2) * 20} y={192 + i * 32} width={80} height="12" rx="3" className="fill-white/35" />
          </g>
        ))}

        <rect x="60" y="310" width="380" height="1" className="fill-white/10" />

        {/* Total */}
        <rect x="60" y="326" width="200" height="16" rx="4" className="fill-emerald-400/30" />
        <rect x="350" y="326" width="100" height="16" rx="4" className="fill-emerald-400/50" />
      </svg>
    </div>
  );
}

export function Pph21Illustration({ className = '' }) {
  return (
    <div className={`relative w-full max-w-[500px] mx-auto ${className}`}>
      <FloatingIcon
        icon={
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        }
        className="-top-4 right-6"
        delay={0}
        duration={3.5}
      />
      <FloatingIcon
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" /><path d="M12 18V6" />
          </svg>
        }
        className="bottom-14 -left-3"
        delay={1.2}
        duration={4}
      />
      <FloatingIcon
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 20h20" /><path d="M5 20V8l7-5 7 5v12" /><rect x="9" y="12" width="6" height="8" rx="1" />
          </svg>
        }
        className="top-1/3 -right-1"
        delay={2.5}
        duration={3}
      />

      <svg viewBox="0 0 500 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
        <rect x="0" y="0" width="500" height="380" rx="20" className="fill-indigo-900/60" />

        {/* Shield Icon Large */}
        <motion.path
          d="M250 50c-60 0-120 20-160 60v60c0 100 100 150 160 170 60-20 160-70 160-170v-60c-40-40-100-60-160-60z"
          className="fill-indigo-700/40 stroke-indigo-400/30"
          strokeWidth="2"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
        />
        <text x="250" y="140" textAnchor="middle" className="fill-white/80 text-xl font-bold" fontSize="28">PPh 21</text>

        {/* Tax Calculation Flow */}
        <rect x="40" y="200" width="200" height="60" rx="12" className="fill-white/10" />
        <rect x="56" y="216" width="100" height="12" rx="4" className="fill-white/25" />
        <rect x="56" y="234" width="160" height="12" rx="4" className="fill-white/40" />

        <motion.path
          d="M248 230 L260 230 L260 218 L272 230 L260 242 L260 230"
          className="fill-white/20"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />

        <rect x="280" y="200" width="180" height="60" rx="12" className="fill-white/10" />
        <rect x="296" y="216" width="100" height="12" rx="4" className="fill-white/25" />
        <rect x="296" y="234" width="140" height="12" rx="4" className="fill-white/40" />

        <motion.path
          d="M248 290 L260 290 L260 278 L272 290 L260 302 L260 290"
          className="fill-white/20"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
        />

        <rect x="40" y="272" width="200" height="60" rx="12" className="fill-white/10" />
        <rect x="56" y="288" width="80" height="12" rx="4" className="fill-white/25" />
        <rect x="56" y="306" width="160" height="12" rx="4" className="fill-white/40" />

        {/* Result */}
        <rect x="280" y="272" width="180" height="60" rx="12" className="fill-emerald-500/20" />
        <rect x="296" y="288" width="80" height="12" rx="4" className="fill-emerald-400/30" />
        <rect x="296" y="306" width="140" height="12" rx="4" className="fill-emerald-400/50" />

        {/* Percentage Labels */}
        <rect x="140" y="180" width="60" height="16" rx="6" className="fill-amber-500/40" />
        <text x="170" y="193" textAnchor="middle" className="fill-white text-xs font-bold" fontSize="10">TER</text>
        <rect x="320" y="180" width="60" height="16" rx="6" className="fill-amber-500/40" />
        <text x="350" y="193" textAnchor="middle" className="fill-white text-xs font-bold" fontSize="10">PKP</text>
      </svg>
    </div>
  );
}

export default function PaySlipIllustration({ variant = 'dashboard', className = '' }) {
  if (variant === 'slip-gaji') return <SlipGajiIllustration className={className} />;
  if (variant === 'pph21') return <Pph21Illustration className={className} />;
  return <DashboardIllustration className={className} />;
}
