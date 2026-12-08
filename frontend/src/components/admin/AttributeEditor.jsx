import { Plus, X } from 'lucide-react';

const COMMON = ['Size', 'Color', 'Ruling Planet', 'Nakshatra', 'Elements', 'Zodiac', 'Chakra', 'Weight in Ratti', 'Country of Origin', 'Day of Importance', 'Preffered Metal to Wear', 'Mantra for Adoption', 'Ideal for'];

// Filterable facts about a product, one value per row (add a row per value: Zodiac → Aries, Zodiac → Leo).
export default function AttributeEditor({ value, onChange }) {
  const set = (i, key, text) => onChange(value.map((row, j) => (j === i ? { ...row, [key]: text } : row)));
  return (
    <div className="space-y-2">
      <datalist id="attribute-names">{COMMON.map(name => <option key={name} value={name} />)}</datalist>
      {value.map((row, i) => (
        <div key={i} className="flex gap-2">
          <input list="attribute-names" value={row.name} onChange={e => set(i, 'name', e.target.value)} placeholder="Name, e.g. Ruling Planet" className="input" />
          <input value={row.value} onChange={e => set(i, 'value', e.target.value)} placeholder="Value, e.g. Sun" className="input" />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-gray-400 hover:text-accent" aria-label="Remove attribute"><X size={18} /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { name: '', value: '' }])} className="btn-outline px-3 py-1.5 text-xs"><Plus size={14} />Add attribute</button>
    </div>
  );
}
