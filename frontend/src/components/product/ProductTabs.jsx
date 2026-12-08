import { useState } from 'react';
import RichText from '../ui/RichText.jsx';

// Description, the category's Do's & Don'ts, "About <category>" and the product's attributes.
export default function ProductTabs({ product }) {
  const tabs = [
    product.description && { id: 'description', label: 'Description', body: <RichText html={product.description} /> },
    product.attributes.length > 0 && {
      id: 'details', label: 'Additional information',
      body: (
        <table className="w-full text-sm">
          <tbody>
            {product.attributes.map(({ name, values }) => (
              <tr key={name} className="border-b border-gray-100"><th className="w-1/3 py-2 pr-4 text-left font-medium text-gray-700">{name}</th><td className="py-2 text-gray-600">{values.join(', ')}</td></tr>
            ))}
          </tbody>
        </table>
      ),
    },
    product.guidance?.dos.length > 0 && { id: 'dos', label: `Do’s of ${product.name}`, body: <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">{product.guidance.dos.map(item => <li key={item}>{item}</li>)}</ul> },
    product.guidance?.donts.length > 0 && { id: 'donts', label: `Don’ts of ${product.name}`, body: <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">{product.guidance.donts.map(item => <li key={item}>{item}</li>)}</ul> },
    product.about && { id: 'about', label: `About ${product.about.title}`, body: <RichText html={product.about.description} /> },
  ].filter(Boolean);
  const [active, setActive] = useState(tabs[0]?.id);
  if (!tabs.length) return null;
  const current = tabs.find(tab => tab.id === active) ?? tabs[0];
  return (
    <section className="card mt-10 p-5">
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-gray-100" role="tablist">
        {tabs.map(tab => (
          <button key={tab.id} type="button" role="tab" aria-selected={tab.id === current.id} onClick={() => setActive(tab.id)}
            className={`-mb-px max-w-xs truncate border-b-2 pb-3 text-sm font-medium ${tab.id === current.id ? 'border-brand text-brand' : 'border-transparent text-gray-600 hover:text-ink'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pt-5" role="tabpanel">{current.body}</div>
    </section>
  );
}
