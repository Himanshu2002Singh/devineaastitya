import { useLayoutEffect, useRef, useState } from 'react';

// HTML from the catalogue and content pages. The server keeps only a safe subset of tags (backend/utils/html.js).
// `collapsed` (a Tailwind max-height class) shows the start of long text with a "Read more" toggle.
export default function RichText({ html, className = '', collapsed = null }) {
  const box = useRef(null);
  const [overflows, setOverflows] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    setOpen(false);
    if (collapsed && box.current) setOverflows(box.current.scrollHeight > box.current.clientHeight + 8);
  }, [html, collapsed]);

  if (!html) return null;
  if (!collapsed) return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  const clipped = overflows && !open;
  return (
    <div className={className}>
      <div
        ref={box}
        className={`rich-text relative overflow-hidden ${open ? '' : collapsed} ${clipped ? '[mask-image:linear-gradient(to_bottom,black_70%,transparent)]' : ''}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {overflows && (
        <button type="button" onClick={() => setOpen(!open)} className="mt-1 text-sm font-semibold text-accent hover:underline" aria-expanded={open}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
