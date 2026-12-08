import { Link } from 'react-router';
import { DEAL, ROWS } from '../../data/home.js';
import Countdown from './Countdown.jsx';
import ProductList from './ProductList.jsx';

export default function DealOfTheWeek() {
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 lg:grid-cols-[17rem_1fr]">
      <Link to={DEAL.to} className="flex flex-col items-center rounded-xl border-2 border-accent p-5 text-center lg:self-start">
        <p className="mb-3 font-semibold">Deal Of The Week</p>
        <Countdown />
        <img src={DEAL.image} alt={DEAL.title} loading="lazy" className="my-4 h-56 w-full object-contain" />
        <h3 className="text-xl font-semibold text-brand">{DEAL.title}</h3>
        <p className="mt-1 text-lg">{DEAL.note}</p>
        <span className="btn-green mt-4 px-6 text-xs uppercase">Shop now</span>
      </Link>
      <ProductList {...ROWS.crystals} columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-5" />
    </section>
  );
}
