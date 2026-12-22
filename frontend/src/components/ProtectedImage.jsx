import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import api from '../services/api';

export default function ProtectedImage({
  imageUrl,
  alt,
  cacheKey,
  className = 'w-full h-48 object-cover',
}) {
  const [objectUrl, setObjectUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl = null;

    async function fetchProtectedImage() {
      if (!imageUrl) {
        setObjectUrl(null);
        return;
      }
      try {
        const path = imageUrl.replace(/^\/api\/v1/, '');
        const res = await api.get(path, { responseType: 'blob' });
        if (active && res.data) {
          createdUrl = URL.createObjectURL(res.data);
          setObjectUrl(createdUrl);
          setFailed(false);
        }
      } catch {
        if (active) {
          setObjectUrl(null);
          setFailed(true);
        }
      }
    }

    fetchProtectedImage();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [imageUrl, cacheKey]);

  if (!imageUrl || failed || !objectUrl) {
    return (
      <div
        className={`${className} bg-sage-50 flex items-center justify-center text-muted border-b border-sage-100`}
        aria-label={alt}
      >
        <ImageIcon className="h-6 w-6 opacity-50" />
      </div>
    );
  }

  return <img src={objectUrl} alt={alt} loading="lazy" className={className} />;
}
