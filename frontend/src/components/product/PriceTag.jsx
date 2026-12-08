import { formatPrice } from '../../lib/format.js';

export default function PriceTag({ price, regularPrice, large = false }) {
  return (
    <p className={`flex flex-wrap items-baseline justify-center gap-x-2 ${large ? 'justify-start text-2xl' : 'text-sm'}`}>
      {regularPrice > price && <del className={`text-gray-400 ${large ? 'text-base' : 'text-xs'}`}>{formatPrice(regularPrice)}</del>}
      <span className="font-semibold text-ink">{formatPrice(price)}</span>
    </p>
  );
}
