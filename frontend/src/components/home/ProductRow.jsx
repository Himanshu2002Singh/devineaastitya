import ProductList from './ProductList.jsx';

export default function ProductRow({ muted = false, ...list }) {
  return (
    <section className={muted ? 'bg-gray-50' : ''}>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <ProductList {...list} />
      </div>
    </section>
  );
}
