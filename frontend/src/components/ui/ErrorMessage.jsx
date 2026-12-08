export default function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="my-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      {error.message ?? String(error)}
      {onRetry && <button type="button" onClick={onRetry} className="ml-3 font-semibold underline">Try again</button>}
    </div>
  );
}
