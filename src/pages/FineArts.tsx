import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

interface FineArt {
  id: string;
  title: string;
  year: string;
  medium: string;
  dimensions: string;
  imageUrl: string;
  orderIndex?: number | null;
}

export function FineArts() {
  const navigate = useNavigate();
  const [fineArts, setFineArts] = useState<FineArt[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [description, setDescription] = useState('');
  const [descLoading, setDescLoading] = useState(true);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [ratioMap, setRatioMap] = useState<Record<string, number>>({});
  const [initialLayoutReady, setInitialLayoutReady] = useState(false);
  const [columnCount, setColumnCount] = useState(3);
  const pageSize = 10;
  const withTimeout = <T,>(promise: PromiseLike<T>, ms: number) =>
    new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Request timed out.')), ms);
      Promise.resolve(promise)
        .then((value) => {
          clearTimeout(timer);
          resolve(value);
        })
        .catch((err) => {
          clearTimeout(timer);
          reject(err);
        });
    });

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('fine_arts')
            .select('id,title,year,medium,dimensions,image_url,order_index')
            .order('order_index', { ascending: true, nullsFirst: false })
            .limit(pageSize),
          10000
        );

        if (!isMounted) return;
        if (error) {
          setError(error.message);
          return;
        }

        const mapped = (data ?? []).map((row: any) => {
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            year: row.year ?? '',
            medium: row.medium ?? '',
            dimensions: row.dimensions ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            orderIndex
          };
        });
        setFineArts(mapped);
        setHasMore(mapped.length === pageSize);
      } catch (err: any) {
        if (!isMounted) return;
        setError(err?.message ?? String(err));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (fineArts.length === 0) {
      if (!initialLayoutReady) {
        setInitialLayoutReady(true);
      }
      return;
    }
    let cancelled = false;
    const preload = async () => {
      const entries = await Promise.all(
        fineArts.map(
          (artwork) =>
            new Promise<[string, number]>((resolve) => {
              const img = new Image();
              img.onload = () => {
                const ratio = img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
                resolve([artwork.id, ratio || 1]);
              };
              img.onerror = () => resolve([artwork.id, 1]);
              img.src = artwork.imageUrl;
            })
        )
      );
      if (cancelled) return;
      setRatioMap(Object.fromEntries(entries));
      if (!initialLayoutReady) {
        setInitialLayoutReady(true);
      }
    };
    preload();
    return () => {
      cancelled = true;
    };
  }, [fineArts]);

  useEffect(() => {
    const getColumnCount = (width: number) => {
      if (width >= 768) return 3;
      if (width >= 350) return 2;
      return 1;
    };
    const updateColumns = () => {
      setColumnCount(getColumnCount(window.innerWidth));
    };
    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => {
      window.removeEventListener('resize', updateColumns);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('page_content')
            .select('description')
            .eq('page', 'fine-arts')
            .maybeSingle(),
          10000
        );
        if (!isMounted) return;
        if (error) {
          setDescLoading(false);
          return;
        }
        if (data?.description) setDescription(data.description);
      } catch {
        if (!isMounted) return;
      } finally {
        if (isMounted) setDescLoading(false);
      }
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

  const packColumns = (items: FineArt[], columns: number) => {
    if (columns <= 1) return [items];
    const heights = Array.from({ length: columns }, () => 0);
    const cols: FineArt[][] = Array.from({ length: columns }, () => []);
    const sorted = [...items].sort((a, b) => {
      const ratioA = ratioMap[a.id] || 1;
      const ratioB = ratioMap[b.id] || 1;
      const heightA = 1 / ratioA;
      const heightB = 1 / ratioB;
      return heightB - heightA;
    });
    sorted.forEach((item) => {
      let minIndex = 0;
      for (let i = 1; i < heights.length; i += 1) {
        if (heights[i] < heights[minIndex]) minIndex = i;
      }
      cols[minIndex].push(item);
      heights[minIndex] += 1 / (ratioMap[item.id] || 1);
    });
    return cols;
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const lastOrderIndex = fineArts[fineArts.length - 1]?.orderIndex;
      const baseQuery = supabase
        .from('fine_arts')
        .select('id,title,year,medium,dimensions,image_url,order_index')
        .order('order_index', { ascending: true, nullsFirst: false });
      const { data, error } =
        typeof lastOrderIndex === 'number'
          ? await baseQuery.gt('order_index', lastOrderIndex).limit(pageSize)
          : await baseQuery.range(fineArts.length, fineArts.length + pageSize - 1);
      if (error) throw error;
      const mapped = (data ?? []).map((row: any) => {
        const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
        return {
          id: row.id,
          title: row.title ?? '',
          year: row.year ?? '',
          medium: row.medium ?? '',
          dimensions: row.dimensions ?? '',
          imageUrl: row.image_url ?? row.imageUrl ?? '',
          orderIndex
        };
      });
      setFineArts((prev) => [...prev, ...mapped]);
      setHasMore(mapped.length === pageSize);
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoadingMore(false);
    }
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
      <section className="max-w-6xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Fine Arts
        </h1>
        {descLoading ? (
          <div className="h-4 w-80 bg-stone-200 animate-pulse rounded" />
        ) : (
          <p
            className="text-sm text-stone-600 leading-relaxed max-w-4xl"
            dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
          />
        )}
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {error ? <p className="text-sm text-red-600 mb-4">{error}</p> : null}
        {loading || !initialLayoutReady ? (
          <div className="text-sm text-stone-400 flex items-center justify-center py-20">
            Loading<span className="loading-dots">...</span>
          </div>
        ) : (
          <div className="flex gap-6">
            {packColumns(fineArts, columnCount).map((column, columnIndex) => (
              <div key={columnIndex} className="flex-1 space-y-6">
                {column.map((artwork) => {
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
              </div>
            ))}
          </div>
        )}
        {!loading && hasMore ? (
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={loadMore}
              className="px-4 py-2 text-xs font-mono border border-stone-300 text-stone-600 hover:text-stone-900 hover:border-stone-500 transition-colors"
              disabled={loadingMore}
            >
              {loadingMore ? 'LOADING...' : 'LOAD MORE'}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
