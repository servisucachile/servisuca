'use client';

// Comparte un texto con el menú del teléfono; en computador lo copia.
import { useState } from 'react';

export default function ShareButton({ text, label = 'Compartir', className = '' }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // la persona cerró el menú de compartir
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copia este texto:', text);
    }
  }

  return (
    <button type="button" onClick={share} className={className}>
      <span aria-live="polite">{copied ? 'Texto copiado' : label}</span>
    </button>
  );
}
