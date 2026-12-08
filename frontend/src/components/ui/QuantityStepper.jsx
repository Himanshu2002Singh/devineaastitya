import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({ value, onChange, max = 20 }) {
  return (
    <div className="inline-flex items-center rounded-full border border-gray-300">
      <button type="button" className="p-2 text-gray-600 hover:text-brand disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Fewer">
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-medium" aria-live="polite">{value}</span>
      <button type="button" className="p-2 text-gray-600 hover:text-brand disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="More">
        <Plus size={14} />
      </button>
    </div>
  );
}
