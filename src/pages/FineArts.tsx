import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

interface FineArt {
  id: string;
  title: string;
  year: string;
  medium: string;
  dimensions: string;
  imageUrl: string;
}

export function FineArts() {
  const navigate = useNavigate();
  const [fineArts, setFineArts] = useState<FineArt[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState('');
  const [descLoading, setDescLoading] = useState(true);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('fine_arts')
        .select('*')
        .order('order_index', { ascending: true });

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setFineArts(
        (data ?? []).map((row: any) => ({
          id: row.id,
          title: row.title ?? '',
          year: row.year ?? '',
          medium: row.medium ?? '',
          dimensions: row.dimensions ?? '',
          imageUrl: row.image_url ?? row.imageUrl ?? ''
        }))
      );
      setLoading(false);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('description')
        .eq('page', 'fine-arts')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setDescLoading(false);
        return;
      }
      if (data?.description) setDescription(data.description);
      setDescLoading(false);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFineArtClick = (artwork: FineArt) => {
    navigate(`/arts/fine-arts/${artwork.id}`, { state: { artwork } });
  };

  const markLoaded = (id: string) => {
    setLoadedMap((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="min-h-screen">
      <style>{`
        @keyframes loading-dots {
          0% { width: 0; }
          100% { width: 1.2em; }
        }
        .loading-dots {
          display: inline-block;
          overflow: hidden;
          vertical-align: bottom;
          width: 0;
          animation: loading-dots 1s steps(4, end) infinite;
        }
      `}</style>
      {/* Header */}
      <section className="max-w-5xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Fine Arts
        </h1>
        {descLoading ? (
          <div className="h-4 w-80 bg-stone-200 animate-pulse rounded" />
        ) : (
          <p
            className="text-sm text-stone-600 leading-relaxed max-w-2xl"
            dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
          />
        )}
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {error ? <p className="text-sm text-red-600 mb-4">{error}</p> : null}
        {loading ? (
          <div className="text-sm text-stone-400 flex items-center justify-center py-20">
            Loading<span className="loading-dots">...</span>
          </div>
        ) : (
          <Masonry columnsCountBreakPoints={{ 350: 2, 768: 3 }} gutter="24px">
            {fineArts.map((artwork) => {
              const isLoaded = loadedMap[artwork.id];
              return (
                <div
                  key={artwork.id}
                  onClick={() => handleFineArtClick(artwork)}
                  className="group relative cursor-pointer overflow-hidden rounded-lg"
                >
                {!isLoaded ? (
                  <div className="absolute inset-0 bg-stone-50 text-stone-400 text-xs flex items-center justify-center">
                    Loading<span className="loading-dots">...</span>
                  </div>
                ) : null}
                  <img
                    src={artwork.imageUrl}
                    alt={artwork.title}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className={`w-full h-auto transition-transform duration-500 group-hover:scale-105 select-none ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                    onLoad={() => markLoaded(artwork.id)}
                    onError={() => markLoaded(artwork.id)}
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-white text-sm font-medium mb-1">{artwork.title}</h3>
                    <div className="flex flex-col gap-0.5 text-xs text-stone-300">
                      <span>{artwork.year}</span>
                      <span>{artwork.medium}</span>
                      <span>{artwork.dimensions}</span>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </Masonry>
        )}
      </section>
    </div>
  );
}
