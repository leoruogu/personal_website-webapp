import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';
import { X } from 'lucide-react';
import { WorldMapPixel } from '../components/WorldMapPixel';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

interface Photo {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  album: string;
  location?: string;
  date?: string;
  coordinates?: { lat: number; lng: number };
  orderIndex?: number | null;
}

export function Photography() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAlbum, setSelectedAlbum] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'map' | 'masonry'>('masonry');
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [description, setDescription] = useState('');
  const [descLoading, setDescLoading] = useState(true);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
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

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('photos')
            .select('id,title,image_url,category,album,location,date,latitude,longitude,order_index')
            .order('order_index', { ascending: true, nullsFirst: false })
            .limit(pageSize),
          10000
        );

        if (!isMounted) return;
        if (error) {
          setError(error.message);
          return;
        }

        const mapped =
          (data ?? []).map((row: any) => {
            const lat = row.latitude ?? row.lat ?? null;
            const lng = row.longitude ?? row.lng ?? null;
            const hasCoords = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
            const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
            return {
              id: row.id,
              title: row.title ?? '',
              imageUrl: row.image_url ?? row.imageUrl ?? '',
              category: row.category ?? '',
              album: row.album ?? '',
              location: row.location ?? '',
              date: row.date ?? '',
              coordinates: hasCoords ? { lat: Number(lat), lng: Number(lng) } : undefined,
              orderIndex
            };
          });
        setPhotos(mapped);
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
    let isMounted = true;
    const load = async () => {
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('page_content')
            .select('description')
            .eq('page', 'photography')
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

  const categories = ['All', ...Array.from(new Set(photos.map(p => p.category).filter(Boolean)))];
  const albums = ['All', ...Array.from(new Set(photos.map(p => p.album).filter(Boolean)))];

  const filteredPhotos = photos.filter(photo => {
    if (selectedCategory !== 'All' && photo.category !== selectedCategory) return false;
    if (selectedAlbum !== 'All' && photo.album !== selectedAlbum) return false;
    return true;
  });

  const handlePhotoClick = (photo: Photo) => {
    navigate(`/arts/photography/${photo.id}`, { state: { photo } });
  };

  // Convert lat/lng to x/y percentage for positioning on map
  const latLngToXY = (lat: number, lng: number) => {
    // Mercator projection for 1000x500 viewBox
    const x = ((lng + 180) / 360) * 100;
    const latRad = (lat * Math.PI) / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y = ((1 - mercN / Math.PI) / 2) * 100;
    return { x, y };
  };

  // Group locations into regions
  const getRegion = (location: string) => {
    const regionMap: Record<string, string> = {
      'New York, NY': 'North America',
      'Los Angeles, CA': 'North America',
      'California Coast': 'North America',
      'Tokyo, Japan': 'Asia',
      'Hong Kong': 'Asia',
      'Seoul, Korea': 'Asia',
      'Dubai, UAE': 'Middle East',
      'Patagonia, Chile': 'South America',
      'Iceland': 'Europe'
    };
    return regionMap[location] || 'Other';
  };

  // Get unique locations with photo counts
  const locationData = photos
    .filter(p => p.coordinates && p.location)
    .reduce((acc, photo) => {
      const key = photo.location!;
      if (!acc[key]) {
        acc[key] = {
          location: photo.location!,
          coordinates: photo.coordinates!,
          region: getRegion(photo.location!),
          photos: []
        };
      }
      acc[key].photos.push(photo);
      return acc;
    }, {} as Record<string, { location: string; coordinates: { lat: number; lng: number }; region: string; photos: Photo[] }>);

  const locations = Object.values(locationData);

  // Group by regions
  const regionData = locations.reduce((acc, loc) => {
    if (!acc[loc.region]) {
      acc[loc.region] = [];
    }
    acc[loc.region].push(loc);
    return acc;
  }, {} as Record<string, typeof locations>);

  const regionPhotos = selectedRegion && regionData[selectedRegion]
    ? regionData[selectedRegion].flatMap(loc => loc.photos).filter(photo => {
        if (selectedCategory !== 'All' && photo.category !== selectedCategory) return false;
        return true;
      })
    : [];

  const markLoaded = (id: string) => {
    setLoadedMap((prev) => ({ ...prev, [id]: true }));
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const lastOrderIndex = photos[photos.length - 1]?.orderIndex;
      const baseQuery = supabase
        .from('photos')
        .select('id,title,image_url,category,album,location,date,latitude,longitude,order_index')
        .order('order_index', { ascending: true, nullsFirst: false });
      const { data, error } =
        typeof lastOrderIndex === 'number'
          ? await baseQuery.gt('order_index', lastOrderIndex).limit(pageSize)
          : await baseQuery.range(photos.length, photos.length + pageSize - 1);
      if (error) throw error;
      const mapped =
        (data ?? []).map((row: any) => {
          const lat = row.latitude ?? row.lat ?? null;
          const lng = row.longitude ?? row.lng ?? null;
          const hasCoords = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            category: row.category ?? '',
            album: row.album ?? '',
            location: row.location ?? '',
            date: row.date ?? '',
            coordinates: hasCoords ? { lat: Number(lat), lng: Number(lng) } : undefined,
            orderIndex
          };
        });
      setPhotos((prev) => [...prev, ...mapped]);
      setHasMore(mapped.length === pageSize);
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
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
      <section className="max-w-6xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-700">
        <h1 className="text-xl font-semibold text-white mb-4 tracking-tight">
          Photography
        </h1>
        {descLoading ? (
          <div className="h-4 w-80 bg-stone-800 animate-pulse rounded mb-6" />
        ) : (
          <p
          className="text-sm text-stone-400 leading-relaxed max-w-4xl mb-6"
            dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
          />
        )}

        {/* Filters Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Category and Location Row (Mobile) / All Filters (Desktop) */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 flex-1 md:flex-initial">
              <span className="text-stone-500 text-xs whitespace-nowrap hidden md:inline">Category:</span>
              {/* Mobile select with prefixed labels */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="md:hidden bg-stone-900 text-white text-xs px-2 py-1.5 rounded-lg border border-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-600 w-full"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'Category: All' : cat}
                  </option>
                ))}
              </select>
              {/* Desktop select without prefix */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="hidden md:block bg-stone-900 text-white text-xs px-2 py-1.5 rounded-lg border border-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-600 w-auto"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div className="flex items-center gap-1.5 flex-1 md:flex-initial">
              <span className="text-stone-500 text-xs whitespace-nowrap hidden md:inline">Location:</span>
              {/* Mobile select with prefixed labels */}
              <select
                value={selectedAlbum}
                onChange={(e) => setSelectedAlbum(e.target.value)}
                className="md:hidden bg-stone-900 text-white text-xs px-2 py-1.5 rounded-lg border border-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-600 w-full"
              >
                {albums.map(album => (
                  <option key={album} value={album}>
                    {album === 'All' ? 'Location: All' : album}
                  </option>
                ))}
              </select>
              {/* Desktop select without prefix */}
              <select
                value={selectedAlbum}
                onChange={(e) => setSelectedAlbum(e.target.value)}
                className="hidden md:block bg-stone-900 text-white text-xs px-2 py-1.5 rounded-lg border border-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-600 w-auto"
              >
                {albums.map(album => (
                  <option key={album} value={album}>{album}</option>
                ))}
              </select>
            </div>

            {/* View Mode Toggle - Desktop only in this row */}
            <div className="hidden md:flex items-center gap-1 bg-stone-900 rounded-lg p-1 flex-shrink-0 ml-auto">
              <button
                onClick={() => setViewMode('masonry')}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  viewMode === 'masonry'
                    ? 'bg-white text-black'
                    : 'text-stone-500 hover:text-white'
                }`}
              >
                Masonry
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  viewMode === 'map'
                    ? 'bg-white text-black'
                    : 'text-stone-500 hover:text-white'
                }`}
              >
                Map
              </button>
            </div>
          </div>

          {/* View Mode Toggle - Mobile only below */}
          <div className="flex md:hidden items-center gap-1 bg-stone-900 rounded-lg p-1 w-full">
            <button
              onClick={() => setViewMode('masonry')}
              className={`flex-1 py-1.5 text-xs rounded transition-colors ${
                viewMode === 'masonry'
                  ? 'bg-white text-black'
                  : 'text-stone-500 hover:text-white'
              }`}
            >
              Masonry
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex-1 py-1.5 text-xs rounded transition-colors ${
                viewMode === 'map'
                  ? 'bg-white text-black'
                  : 'text-stone-500 hover:text-white'
              }`}
            >
              Map
            </button>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {error ? <p className="text-sm text-red-400 mb-4">{error}</p> : null}
        {loading ? (
          <div className="text-sm text-stone-400 flex items-center justify-center py-20">
            Loading<span className="loading-dots">...</span>
          </div>
        ) : viewMode === 'masonry' ? (
          <Masonry columnsCountBreakPoints={{350: 2, 768: 3}} gutter="24px">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => handlePhotoClick(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-lg"
              >
                {!loadedMap[photo.id] ? (
                  <div className="absolute inset-0 bg-stone-900 text-stone-400 text-xs flex items-center justify-center">
                    Loading<span className="loading-dots">...</span>
                  </div>
                ) : null}
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className={`w-full h-auto transition-transform duration-500 group-hover:scale-105 select-none ${loadedMap[photo.id] ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => markLoaded(photo.id)}
                  onError={() => markLoaded(photo.id)}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-white text-sm font-medium mb-1">{photo.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-stone-300">
                      {photo.location && <span>{photo.location}</span>}
                      {photo.location && photo.date && <span>•</span>}
                      {photo.date && <span>{photo.date}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Masonry>
        ) : (
          /* Map View */
          <div className="relative">
            {/* World Map */}
            <div className="relative w-full h-[500px] md:h-[700px] bg-stone-950 rounded-lg overflow-hidden">
              {/* Enhanced Pixel-style World Map SVG */}
              <WorldMapPixel />

              {/* Photo Previews at Locations */}
              {locations.map((loc) => {
                const { x, y } = latLngToXY(loc.coordinates.lat, loc.coordinates.lng);
                const displayPhotos = loc.photos.slice(0, 3); // Show up to 3 photos per location
                
                return (
                  <div
                    key={loc.location}
                    className="absolute"
                    style={{ 
                      left: `${x}%`, 
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <button
                      onClick={() => setSelectedRegion(loc.region)}
                      className="group relative"
                      aria-label={`View photos from ${loc.region}`}
                    >
                      {/* Photo cluster */}
                      <div className="relative">
                        {displayPhotos.map((photo, photoIndex) => (
                          <div
                            key={photo.id}
                            className="absolute transition-all duration-300 group-hover:scale-110"
                            style={{
                              left: `${photoIndex * 8}px`,
                              top: `${photoIndex * 8}px`,
                              zIndex: photoIndex,
                              transform: `rotate(${(photoIndex - 1) * 5}deg)`
                            }}
                          >
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 border-white shadow-2xl relative">
                              {!loadedMap[photo.id] ? (
                                <div className="absolute inset-0 bg-stone-900 text-stone-400 text-[10px] flex items-center justify-center">
                                  Loading<span className="loading-dots">...</span>
                                </div>
                              ) : null}
                              <img
                                src={photo.imageUrl}
                                alt={photo.title}
                                loading="lazy"
                                decoding="async"
                                fetchPriority="low"
                                className={`w-full h-full object-cover select-none ${loadedMap[photo.id] ? 'opacity-100' : 'opacity-0'}`}
                                onLoad={() => markLoaded(photo.id)}
                                onError={() => markLoaded(photo.id)}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                              />
                            </div>
                          </div>
                        ))}
                        {/* Photo count badge */}
                        {loc.photos.length > 1 && (
                          <div className="absolute -top-2 -right-2 bg-white text-black text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center shadow-lg z-10">
                            {loc.photos.length}
                          </div>
                        )}
                      </div>

                      {/* Location label on hover */}
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                        <div className="font-medium">{loc.location}</div>
                        <div className="text-stone-400 text-[10px]">{loc.region}</div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Region Photos Modal */}
            {selectedRegion && regionPhotos.length > 0 && (
              <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedRegion(null)}>
                <div className="bg-stone-900 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-6 border-b border-stone-700">
                    <div>
                      <h3 className="text-white text-xl font-semibold">{selectedRegion}</h3>
                      <p className="text-stone-400 text-sm mt-1">
                        {regionData[selectedRegion].map(loc => loc.location).join(', ')} • {regionPhotos.length} {regionPhotos.length === 1 ? 'photo' : 'photos'}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedRegion(null)}
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                      aria-label="Close"
                    >
                      <X className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Modal Content - Photo Grid */}
                  <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {regionPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          onClick={() => {
                            setSelectedRegion(null);
                            handlePhotoClick(photo);
                          }}
                          className="group relative cursor-pointer overflow-hidden rounded-lg aspect-square"
                        >
                          {!loadedMap[photo.id] ? (
                            <div className="absolute inset-0 bg-stone-900 text-stone-400 text-[10px] flex items-center justify-center">
                              Loading<span className="loading-dots">...</span>
                            </div>
                          ) : null}
                          <img
                            src={photo.imageUrl}
                            alt={photo.title}
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none ${loadedMap[photo.id] ? 'opacity-100' : 'opacity-0'}`}
                            onLoad={() => markLoaded(photo.id)}
                            onError={() => markLoaded(photo.id)}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="absolute bottom-0 left-0 right-0 p-3">
                              <h4 className="text-white text-xs font-medium mb-1 line-clamp-1">{photo.title}</h4>
                              <div className="flex items-center gap-2 text-[10px] text-stone-300">
                                <span>{photo.category}</span>
                                {photo.location && (
                                  <>
                                    <span>•</span>
                                    <span className="line-clamp-1">{photo.location}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {!loading && viewMode === 'masonry' && hasMore ? (
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={loadMore}
              className="px-4 py-2 text-xs font-mono border border-stone-700 text-stone-300 hover:text-white hover:border-stone-500 transition-colors"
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
