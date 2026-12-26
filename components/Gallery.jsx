'use client';

// ============================================================
// GALERÍA DE FOTOS NAVEGABLE (página de producto)
// Se desliza con el dedo; también con flechas y miniaturas
// ============================================================
import { useRef, useState } from 'react';
import Image from 'next/image';

export default function Gallery({ images, alt }) {
  const [index, setIndex] = useState(0);
  const track = useRef(null);
  const total = images?.length || 0;

  if (total === 0) {
    return (
      <div className="aspect-[4/3] rounded-xl bg-ink-900 border border-ink-800 flex items-center justify-center text-ink-500">
        Sin fotos disponibles
      </div>
    );
  }

  // El desplazamiento manda: el número de foto se calcula desde ahí
  const goTo = (i) => {
    const el = track.current;
    el.scrollTo({ left: ((i + total) % total) * el.clientWidth, behavior: 'smooth' });
  };
  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);
  const handleScroll = (e) =>
    setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));

  return (
    <div>
      {/* Foto principal */}
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-ink-900 border border-ink-800">
        <div
          ref={track}
          onScroll={handleScroll}
          className="flex h-full snap-x snap-mandatory overflow-x-auto scrollbar-hide"
        >
          {images.map((img, i) => (
            <div key={img} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={img}
                alt={`${alt} - foto ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-ink-950/70 text-white text-xl hover:bg-ink-950 transition-colors"
            >
              ‹
            </button>
            <button
              onClick={next}
              aria-label="Foto siguiente"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-ink-950/70 text-white text-xl hover:bg-ink-950 transition-colors"
            >
              ›
            </button>
            <span className="absolute bottom-2 right-3 rounded bg-ink-950/70 px-2 py-0.5 text-xs text-ink-300">
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>

      {/* Miniaturas */}
      {total > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={`relative shrink-0 h-16 w-20 rounded-lg overflow-hidden border-2 transition-colors ${
                i === index ? 'border-brand-500' : 'border-ink-700 hover:border-ink-500'
              }`}
            >
              <Image
                src={img}
                alt={`${alt} - miniatura ${i + 1}`}
                fill
                loading="lazy"
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
