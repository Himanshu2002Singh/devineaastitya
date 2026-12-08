import { Link } from 'react-router';
import { PROMOS } from '../../data/home.js';
import { categoryUrl } from '../../lib/format.js';

export default function PromoCards() {
  return (
    <section className="mx-auto grid max-w-7xl gap-4 px-4 py-8 md:grid-cols-3">
      {PROMOS.map(promo => (
        <Link key={promo.title} to={categoryUrl(promo.slug)} className={`group relative flex h-48 overflow-hidden rounded-xl sm:h-56 ${promo.tone}`}>
          <div className="relative z-10 flex w-3/5 flex-col justify-center p-6">
            <h3 className="text-xl leading-tight font-semibold">{promo.title}</h3>
            <p className="mt-2 text-sm text-gray-600">{promo.note}</p>
            <span className="btn-primary mt-4 self-start px-4 py-1.5 text-xs uppercase">Shop now</span>
          </div>
          <img src={promo.image} alt="" loading="lazy" className="absolute inset-y-4 right-3 h-[calc(100%-2rem)] w-2/5 object-contain transition duration-300 group-hover:scale-105" />
        </Link>
      ))}
    </section>
  );
}
