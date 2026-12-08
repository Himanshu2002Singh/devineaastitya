import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} – Divinee Asstitva` : 'Divinee Asstitva – Rudraksha, Crystals & Remedies';
  }, [title]);
}
