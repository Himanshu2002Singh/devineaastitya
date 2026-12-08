import { BadgeCheck } from 'lucide-react';
import { WHY_CHOOSE } from '../../data/home.js';

export default function WhyChoose() {
  return (
    <section className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-center text-2xl font-semibold sm:text-3xl">Why Choose <span className="text-brand">Divinee Asstitva</span>?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map(item => (
            <div key={item.title} className="card p-5">
              <BadgeCheck className="text-brand" />
              <h3 className="mt-3 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
