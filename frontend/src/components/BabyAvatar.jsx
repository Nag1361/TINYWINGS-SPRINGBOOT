import { useEffect, useState } from 'react';
import api from '../services/api';

export default function BabyAvatar({ baby, sizeClass = 'h-12 w-12', textSizeClass = 'text-base' }) {
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    let active = true;
    let currentObjectUrl = null;

    async function fetchPhoto() {
      if (!baby?.hasPhoto || !baby?.photoUrl) {
        setBlobUrl(null);
        return;
      }
      try {
        const path = baby.photoUrl.replace(/^\/api\/v1/, '');
        const res = await api.get(path, { responseType: 'blob' });
        if (active && res.data) {
          currentObjectUrl = URL.createObjectURL(res.data);
          setBlobUrl(currentObjectUrl);
        }
      } catch {
        if (active) {
          setBlobUrl(null);
        }
      }
    }

    fetchPhoto();

    return () => {
      active = false;
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
      }
    };
  }, [baby?.id, baby?.hasPhoto, baby?.photoUrl, baby?.updatedAt]);

  const initial = (baby?.name || 'B').trim().charAt(0).toUpperCase();

  if (blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={`${baby.name} profile`}
        className={`${sizeClass} rounded-2xl object-cover border border-sage-200 bg-sage-50 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-peach-100 text-ink font-semibold ${textSizeClass} flex items-center justify-center border border-sage-200/70 shrink-0`}
      aria-label={`${baby?.name || 'Baby'} avatar`}
    >
      {initial}
    </div>
  );
}
