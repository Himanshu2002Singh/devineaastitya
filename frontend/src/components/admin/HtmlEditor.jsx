import { Bold, Heading3, Italic, Link2, List, ListOrdered, Pilcrow } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// A small visual editor for descriptions and pages, with an HTML view for pasting. The server cleans whatever
// is saved down to safe tags (backend/utils/html.js), so formatting beyond the toolbar is dropped there.
export default function HtmlEditor({ value, onChange, minHeight = 220 }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('visual');

  useEffect(() => {
    if (mode === 'visual' && ref.current && ref.current.innerHTML !== (value ?? '')) ref.current.innerHTML = value ?? '';
  }, [value, mode]);

  const command = (name, argument) => () => {
    ref.current?.focus();
    document.execCommand(name, false, argument);
    onChange(ref.current.innerHTML);
  };
  const link = () => {
    const url = window.prompt('Link address (https://… or /page)');
    if (url) command('createLink', url)();
  };
  const tools = [
    [Bold, 'Bold', command('bold')], [Italic, 'Italic', command('italic')], [Heading3, 'Heading', command('formatBlock', 'h3')],
    [Pilcrow, 'Paragraph', command('formatBlock', 'p')], [List, 'Bullet list', command('insertUnorderedList')],
    [ListOrdered, 'Numbered list', command('insertOrderedList')], [Link2, 'Link', link],
  ];

  return (
    <div className="overflow-hidden rounded-md border border-gray-300">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1">
        {mode === 'visual' && tools.map(([Icon, label, action]) => (
          <button key={label} type="button" onMouseDown={e => e.preventDefault()} onClick={action} title={label} aria-label={label} className="rounded p-1.5 text-gray-600 hover:bg-white hover:text-brand"><Icon size={15} /></button>
        ))}
        <button type="button" onClick={() => setMode(mode === 'visual' ? 'html' : 'visual')} className="ml-auto text-xs font-semibold text-brand">
          {mode === 'visual' ? 'Edit HTML' : 'Visual editor'}
        </button>
      </div>
      {mode === 'visual'
        ? <div ref={ref} contentEditable suppressContentEditableWarning onInput={e => onChange(e.currentTarget.innerHTML)} className="rich-text max-h-[480px] overflow-y-auto p-3 outline-none" style={{ minHeight }} />
        : <textarea value={value ?? ''} onChange={e => onChange(e.target.value)} className="block w-full p-3 font-mono text-xs outline-none" style={{ minHeight }} />}
    </div>
  );
}
