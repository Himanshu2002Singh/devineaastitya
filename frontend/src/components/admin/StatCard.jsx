export default function StatCard({ label, value, note, icon: Icon }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between text-sm text-gray-500">{label}{Icon && <Icon size={18} className="text-brand" />}</div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-gray-400">{note}</p>}
    </div>
  );
}
