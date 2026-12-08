import { useState } from 'react';

export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0);
  if (!images.length) return <div className="flex aspect-[3/4] max-h-[75vh] items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-400">No photo</div>;
  return (
    <div>
      <div className="aspect-[3/4] max-h-[75vh] w-full overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
        <img src={images[active]} alt={name} className="h-full w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} className={`aspect-[3/4] overflow-hidden rounded-lg border-2 bg-gray-50 ${i === active ? 'border-brand' : 'border-transparent'}`}>
              <img src={src} alt="" loading="lazy" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
