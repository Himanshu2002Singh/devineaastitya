import { Quote } from 'lucide-react';
import { Link } from 'react-router';
import { TESTIMONIALS } from '../../data/home.js';

export default function Testimonials() {
  return (
    <section className="bg-brand-light/60 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <p className="text-center text-xs font-semibold tracking-widest text-accent uppercase">Testimonials</p>
        <h2 className="mt-1 text-center text-2xl font-semibold">What our Clients Speak</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map(item => (
            <figure key={item.name} className="card flex flex-col p-5">
              <Quote className="text-brand/40" />
              <blockquote className="mt-2 flex-1 text-sm leading-6 text-gray-600">{item.text}</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                {item.image && <img src={item.image} alt="" className="h-10 w-10 rounded-full object-cover" />}
                <span><span className="block text-sm font-semibold">{item.name}</span>{item.place && <span className="text-xs text-gray-500">{item.place}</span>}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6 text-center"><Link to="/testimonials" className="btn-outline">View all</Link></div>
      </div>
    </section>
  );
}
