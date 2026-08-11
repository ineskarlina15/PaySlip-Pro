const variants = {
  default: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm',
  glass: 'glass',
  gradient: 'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850 border border-gray-200 dark:border-gray-700 shadow-sm',
};

export default function Card({ children, className = '', padding = true, variant = 'default', hover = false }) {
  return (
    <div className={`
      min-w-0 max-w-full rounded-2xl transition-all duration-300
      ${variants[variant] || variants.default}
      ${padding ? 'p-6' : ''}
      ${hover ? 'hover:shadow-lg hover:-translate-y-0.5' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
}
