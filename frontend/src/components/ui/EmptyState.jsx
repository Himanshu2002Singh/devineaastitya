import { Link } from 'react-router';

export default function EmptyState({ title, text, action, to }) {
  return (
    <div className="card mx-auto my-10 max-w-lg px-6 py-12 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      {text && <p className="mt-2 text-sm text-gray-500">{text}</p>}
      {action && to && <Link to={to} className="btn-primary mt-6">{action}</Link>}
    </div>
  );
}
