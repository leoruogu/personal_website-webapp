import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface FineArt {
  id: string;
  title: string;
  year: string;
  medium: string;
  dimensions: string;
  imageUrl: string;
  fullImageUrl?: string;
}

export function FineArtDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [artwork, setArtwork] = useState<FineArt | null>(
    (location.state?.artwork as FineArt) ?? null
  );
  const [loading, setLoading] = useState(!artwork || !artwork.fullImageUrl);
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (!id || (artwork && artwork.fullImageUrl)) return;
    let isMounted = true;

    const load = async () => {
      const { data } = await supabase
        .from('fine_arts')
        .select('id,title,year,medium,dimensions,image_url')
        .eq('id', id)
        .maybeSingle();
      if (!isMounted) return;
      if (!data) {
        navigate('/arts/fine-arts');
        return;
      }
      setArtwork({
        id: data.id,
        title: data.title ?? '',
        year: data.year ?? '',
        medium: data.medium ?? '',
        dimensions: data.dimensions ?? '',
        imageUrl: artwork?.imageUrl ?? '',
        fullImageUrl: data.image_url ?? ''
      });
      setLoading(false);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [id, artwork, navigate]);

  if (loading && !artwork) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center text-stone-300 text-sm">
        Loading...
      </div>
    );
  }

  if (!artwork) {
    return null;
  }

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
                navigate('/arts/fine-arts');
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
        {artwork.fullImageUrl ? (
          <img
            src={artwork.fullImageUrl}
            alt={artwork.title}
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
        aria-label="Previous artwork"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>

      <button
        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
        aria-label="Next artwork"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>

      {/* Footer Info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent">
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
          <h2 className="text-white text-2xl font-semibold mb-2">{artwork.title}</h2>
          <div className="flex flex-wrap items-center gap-3 text-stone-300">
            {[artwork.year, artwork.medium, artwork.dimensions]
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
