import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Photo {
  id: string;
  title: string;
  imageUrl: string;
  fullImageUrl?: string;
  category: string;
  album: string;
  location?: string;
  date?: string;
}

export function PhotoDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [photo, setPhoto] = useState<Photo | null>((location.state?.photo as Photo) ?? null);
  const [loading, setLoading] = useState(!photo || !photo.fullImageUrl);
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (!id || (photo && photo.fullImageUrl)) return;
    let isMounted = true;

    const load = async () => {
      const { data } = await supabase
        .from('photos')
        .select('id,title,image_url,thumbnail_url,category,album,location,date')
        .eq('id', id)
        .maybeSingle();
      if (!isMounted) return;
      if (!data) {
        navigate('/arts/photography');
        return;
      }
      setPhoto({
        id: data.id,
        title: data.title ?? '',
        imageUrl: data.thumbnail_url ?? photo?.imageUrl ?? '',
        fullImageUrl: data.image_url ?? '',
        category: data.category ?? '',
        album: data.album ?? '',
        location: data.location ?? '',
        date: data.date ?? ''
      });
      setLoading(false);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [id, photo, navigate]);

  if (loading && !photo) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center text-stone-300 text-sm">
        Loading...
      </div>
    );
  }

  if (!photo) {
    return null;
  }

  const displaySrc = photo.fullImageUrl ?? '';

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between p-6">
          <button
            onClick={() => {
              if (from) {
                navigate(-1);
              } else {
                navigate('/arts/photography');
              }
            }}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="w-full h-full flex items-center justify-center p-6 md:p-12">
        {displaySrc ? (
          <img
            src={displaySrc}
            alt={photo.title}
            className="max-w-full max-h-full object-contain select-none"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        ) : (
          <div className="text-stone-400 text-sm">Loading...</div>
        )}
      </div>

      {/* Navigation Arrows */}
      <button
        className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
        aria-label="Previous photo"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>

      <button
        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
        aria-label="Next photo"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>

      {/* Footer Info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent">
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
          <h2 className="text-white text-2xl font-semibold mb-2">{photo.title}</h2>
          <div className="flex flex-wrap items-center gap-3 text-stone-300">
            {[photo.category, photo.album]
              .filter((value) =>
                typeof value === 'string' ? value.trim().length > 0 : value !== null && value !== undefined
              )
              .map((value, index) => (
                <span key={`${String(value)}-${index}`} className="px-2.5 py-1 bg-white/10 rounded text-sm">
                  {String(value)}
                </span>
              ))}
            {[photo.location, photo.date]
              .filter((value) =>
                typeof value === 'string' ? value.trim().length > 0 : value !== null && value !== undefined
              )
              .map((value, index, items) => (
                <span key={`${String(value)}-${index}`} className="text-sm">
                  {String(value)}
                  {index < items.length - 1 ? ' •' : ''}
                </span>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
