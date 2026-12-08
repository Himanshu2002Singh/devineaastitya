import { useCatalog } from '../context/CatalogContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Built from each top-level category's Do's & Don'ts (edited in Admin → Categories).
export default function DosDontsPage() {
  usePageTitle('Do’s & Don’ts');
  const { categories } = useCatalog();
  const blocks = categories.filter(c => c.dos?.length || c.donts?.length);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-center text-2xl font-semibold">Welcome to <span className="text-brand">Divinee Asstitva</span></h1>
      <p className="mt-1 text-center text-lg">Sacred Guidelines: A Divine Journey to Self-Discovery</p>
      <p className="mx-auto mt-4 max-w-3xl text-center text-sm leading-6 text-gray-600">
        To ensure your sacred tools—like Rudraksha and Malas—retain their divine energy and effectiveness, we have compiled these essential Do’s and Don’ts.
        Following these Vedic practices will help you honor the sanctity of your spiritual journey and achieve the balance you seek.
      </p>
      <div className="mt-8 space-y-6">
        {blocks.map(category => (
          <section key={category.id} className="card overflow-hidden">
            <h2 className="border-b border-gray-200 bg-gray-50 px-5 py-3 text-lg font-semibold">{category.name}</h2>
            <div className="grid md:grid-cols-2">
              <div className="p-5 md:border-r md:border-gray-200">
                <h3 className="mb-3 text-sm font-semibold text-green-700 uppercase">Do’s</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{category.dos.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
              <div className="p-5">
                <h3 className="mb-3 text-sm font-semibold text-red-600 uppercase">Don’ts</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{category.donts.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
