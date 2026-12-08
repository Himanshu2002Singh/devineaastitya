import { useState } from 'react';
import { api } from '../../lib/api.js';
import { formatPrice } from '../../lib/format.js';
import ErrorMessage from '../ui/ErrorMessage.jsx';

// Excel import: "Check file" shows what would change, "Import" then does it.
export default function ProductImport({ onDone, onClose }) {
  const [file, setFile] = useState(null);
  const [isActive, setIsActive] = useState(true);
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const send = async dryRun => {
    const form = new FormData();
    form.append('file', file);
    form.append('isActive', isActive);
    form.append('dryRun', dryRun);
    setBusy(true);
    setError(null);
    try {
      const result = await api.postForm('/admin/products/import', form);
      setReport(result);
      if (!dryRun) onDone();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card mb-6 space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Import products from Excel</h2>
        <button type="button" onClick={onClose} className="text-sm text-gray-500">Close</button>
      </div>
      <p className="text-sm text-gray-500">
        Reads every sheet with “SKU Code” and “Product Tag” columns. A product already in the store (same SKU) only gets its
        price and MRP updated. A row without a price never changes a price. New products are added without photos (add them later from Edit),
        and new products without a price get ₹0 and stay hidden until you set one. Repeated SKUs are skipped.
      </p>
      <label className="label block max-w-sm">Excel file (.xlsx)
        <input type="file" accept=".xlsx" className="input mt-1" onChange={e => { setFile(e.target.files[0] ?? null); setReport(null); }} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={e => { setIsActive(e.target.checked); setReport(null); }} />
        Show new products that have a price in the store straight away
      </label>
      <ErrorMessage error={error} />
      <div className="flex gap-2">
        <button type="button" disabled={busy || !file} onClick={() => send(true)} className="btn-outline">Check file</button>
        {report?.dryRun && report.created + report.updated > 0 && (
          <button type="button" disabled={busy} onClick={() => send(false)} className="btn-primary">Import now</button>
        )}
      </div>
      {report && <ImportReport report={report} />}
    </div>
  );
}

const rupees = value => formatPrice(value);

function List({ title, items, render }) {
  if (!items.length) return null;
  return (
    <details className="rounded border border-gray-200" open={items.length <= 10}>
      <summary className="cursor-pointer px-3 py-2 font-medium">{title} ({items.length})</summary>
      <ul className="max-h-64 space-y-1 overflow-y-auto px-3 pb-2 text-gray-600">{items.map(render)}</ul>
    </details>
  );
}

function ImportReport({ report }) {
  const will = report.dryRun;
  return (
    <div className="space-y-3 text-sm">
      <p className="font-medium">
        {will ? 'Will add' : 'Added'} {report.created} new
        {report.hiddenWithoutPrice > 0 && ` (${report.hiddenWithoutPrice} without a price, kept hidden)`},
        {will ? ' will update' : ' updated'} {report.updated}, {report.unchanged} already up to date, skipped {report.skipped.length}.
      </p>
      {report.ignoredSheets.length > 0 && <p className="text-amber-700">Sheets without an “SKU Code” column, not read: {report.ignoredSheets.join(', ')}.</p>}
      <List title="Price changes" items={report.priceChanges} render={c => (
        <li key={c.sku}>{c.name} <span className="text-gray-400">· {c.sku}</span>: {rupees(c.from)} → <b>{rupees(c.to)}</b></li>
      )} />
      <List title="New products" items={report.newProducts} render={p => (
        <li key={p.sku}>
          {p.name} <span className="text-gray-400">· {p.sku} · {p.categories.join(', ')}</span> · {p.price ? rupees(p.price) : <span className="text-amber-700">no price, hidden</span>}
        </li>
      )} />
      <List title="Skipped rows" items={report.skipped} render={s => (
        <li key={`${s.sheet}-${s.row}`}>{s.sheet} row {s.row}: {s.name} – {s.reason}</li>
      )} />
    </div>
  );
}
