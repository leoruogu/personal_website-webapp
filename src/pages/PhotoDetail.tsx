import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Photo {
  id: string;
  title: string;
  imageUrl: string;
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
  const [loading, setLoading] = useState(!photo);

  useEffect(() => {
    if (photo || !id) return;
    let isMounted = true;

    const load = async () => {
      const { data } = await supabase
        .from('photos')
        .select('id,title,image_url,category,album,location,date')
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
        imageUrl: data.image_url ?? data.imageUrl ?? '',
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

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between p-6">
          <button
            onClick={() => navigate('/arts/photography')}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="w-full h-full flex items-center justify-center p-6 md:p-12">
        <img
          src={photo.imageUrl}
          alt={photo.title}
          className="max-w-full max-h-full object-contain select-none"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
        />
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
            <span className="px-2.5 py-1 bg-white/10 rounded text-sm">{photo.category}</span>
            <span className="px-2.5 py-1 bg-white/10 rounded text-sm">{photo.album}</span>
            {photo.location ? (
              <>
                <span className="text-stone-500">?</span>
                <span className="text-sm">{photo.location}</span>
              </>
            ) : null}
            {photo.date ? (
              <>
                <span className="text-stone-500">?</span>
                <span className="text-sm">{photo.date}</span>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
