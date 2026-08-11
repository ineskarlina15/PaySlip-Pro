import { parseNumeric } from '../../utils/formatters';

export default function MoneyInput({ label, value, onChange, error, required = false, placeholder = 'Rp 0', ...props }) {
  const handleChange = (e) => {
    const raw = e.target.value;
    const num = parseNumeric(raw);
    onChange?.(num);
  };

  const displayValue = value != null && value !== '' ? `Rp ${Number(value).toLocaleString('id-ID')}` : '';

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type="text"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          className={`
            w-full px-4 py-2.5 rounded-xl border text-sm
            bg-white dark:bg-gray-800 text-gray-900 dark:text-white
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            transition-all duration-200
            ${error
              ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500'
              : 'border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500'
            }
            focus:outline-none focus:ring-2
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
