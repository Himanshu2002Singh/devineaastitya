import { Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

export default function SearchBox({ className = '', onDone }) {
  const [params] = useSearchParams();
  const [text, setText] = useState(params.get('q') ?? '');
  const navigate = useNavigate();
  const submit = event => {
    event.preventDefault();
    const q = text.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    onDone?.();
  };
  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder="Search for products…"
        aria-label="Search products"
        className="w-full rounded-full border border-gray-300 bg-gray-50 py-2 pr-4 pl-9 text-sm outline-none focus:border-brand focus:bg-white"
      />
    </form>
  );
}
