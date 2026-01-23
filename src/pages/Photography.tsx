import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';
import { X } from 'lucide-react';
import { WorldMapPixel } from '../components/WorldMapPixel';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

interface Photo {
  id: string;
  title: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  fullImageUrl?: string;
  category: string;
  album: string;
  location?: string;
  date?: string;
  coordinates?: { lat: number; lng: number };
  mapX?: number | null;
  mapY?: number | null;
  orderIndex?: number | null;
}

export function Photography() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAlbum, setSelectedAlbum] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'map' | 'masonry'>('map');
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [description, setDescription] = useState('');
  const [descLoading, setDescLoading] = useState(true);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const pageSize = 2000;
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
  const [fullFetchError, setFullFetchError] = useState('');
  const fullFetchInFlight = useRef(new Set<string>());
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const shuffleSeed = useRef(Math.random().toString(36).slice(2, 10));
  const [masonryShuffleSeed, setMasonryShuffleSeed] = useState(
    () => Math.random().toString(36).slice(2, 10)
  );

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('photos')
            .select('id,title,thumbnail_url,category,album,location,date,latitude,longitude,map_x,map_y,order_index')
            .order('order_index', { ascending: true, nullsFirst: false })
            .order('id', { ascending: true }),
          20000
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
            const thumbnailUrl = row.thumbnail_url ?? '';
            return {
              id: row.id,
              title: row.title ?? '',
              imageUrl: undefined,
              thumbnailUrl,
              category: row.category ?? '',
              album: row.album ?? '',
              location: row.location ?? '',
              date: row.date ?? '',
              coordinates: hasCoords ? { lat: Number(lat), lng: Number(lng) } : undefined,
              mapX: row.map_x !== null && row.map_x !== undefined ? Number(row.map_x) : null,
              mapY: row.map_y !== null && row.map_y !== undefined ? Number(row.map_y) : null,
              orderIndex
            };
          });
        setPhotos(mapped);
        setHasMore(false);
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
          20000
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
    const detailPhoto = {
      ...photo,
      imageUrl: photo.thumbnailUrl ?? photo.imageUrl ?? '',
      fullImageUrl: photo.imageUrl
    };
    navigate(`/arts/photography/${photo.id}`, { state: { photo: detailPhoto } });
  };

  const MAP_LNG_SHIFT = 180;
  const MAP_X_OFFSET = 4;
  const MAP_Y_OFFSET = 6;
  const MAP_X_SCALE = 92;
  const MAP_Y_SCALE = 88;

  // Convert lat/lng to x/y percentage for positioning on map (Pacific centered)
  const latLngToXY = (lat: number, lng: number) => {
    const xNorm = (((lng + 180 + MAP_LNG_SHIFT) / 360) * 100 + 100) % 100;
    const yNorm = ((90 - lat) / 180) * 100;
    const scaleX = MAP_X_SCALE / 100;
    const offsetX = MAP_X_OFFSET;
    const scaleY = MAP_Y_SCALE / 100;
    const offsetY = MAP_Y_OFFSET;
    const x = xNorm * scaleX + offsetX;
    const y = yNorm * scaleY + offsetY;
    return { x, y };
  };

  const locationData = photos
    .filter(p => p.location && (p.coordinates || (Number.isFinite(p.mapX) && Number.isFinite(p.mapY))))
    .reduce((acc, photo) => {
      const key = photo.location ?? '';
      if (!acc[key]) {
        acc[key] = {
          location: key,
          region: key,
          photos: [],
          sumLat: 0,
          sumLng: 0,
          count: 0,
          sumMapX: 0,
          sumMapY: 0,
          countMap: 0
        };
      }
      acc[key].photos.push(photo);
      if (photo.coordinates) {
        acc[key].sumLat += photo.coordinates.lat;
        acc[key].sumLng += photo.coordinates.lng;
        acc[key].count += 1;
      }
      if (Number.isFinite(photo.mapX) && Number.isFinite(photo.mapY)) {
        acc[key].sumMapX += Number(photo.mapX);
        acc[key].sumMapY += Number(photo.mapY);
        acc[key].countMap += 1;
      }
      return acc;
    }, {} as Record<string, { location: string; region: string; photos: Photo[]; sumLat: number; sumLng: number; count: number; sumMapX: number; sumMapY: number; countMap: number }>);

  const locations = Object.values(locationData).map((item) => ({
    location: item.location,
    region: item.region,
    photos: item.photos,
    coordinates: {
      lat: item.count ? item.sumLat / item.count : 0,
      lng: item.count ? item.sumLng / item.count : 0
    },
    mapX: item.countMap ? item.sumMapX / item.countMap : null,
    mapY: item.countMap ? item.sumMapY / item.countMap : null
  }));
  const positionedLocations = useMemo(
    () =>
      locations.map((loc) => {
        const hasManual = Number.isFinite(loc.mapX) && Number.isFinite(loc.mapY);
        let { x, y } = hasManual
          ? { x: Number(loc.mapX), y: Number(loc.mapY) }
          : latLngToXY(loc.coordinates.lat, loc.coordinates.lng);
        x = Math.max(2, Math.min(98, x));
        y = Math.max(4, Math.min(96, y));
        return { ...loc, x, y };
      }),
    [locations]
  );
  const hashToUnit = (value: string) => {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    return (Math.abs(hash) % 1000) / 1000;
  };

  const seededShuffle = <T,>(items: T[], seed: string) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const rand = hashToUnit(`${seed}-${i}`);
      const j = Math.floor(rand * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  const getPileOffsets = (seed: string, index: number, total: number) => {
    const baseRand = hashToUnit(`${seed}-${index}-base`);
    const tiltRand = hashToUnit(`${seed}-${index}-tilt`);
    const jitterRand = hashToUnit(`${seed}-${index}-jitter`);
    const spread = 10 + Math.min(total, 10) * 6;
    const radius = 4 + baseRand * spread;
    const angle = jitterRand * Math.PI * 2;
    const baseX = Math.cos(angle) * radius;
    const baseY = Math.sin(angle) * radius;
    const hoverRadius = radius + 18 + tiltRand * 8;
    const hoverX = Math.cos(angle) * hoverRadius;
    const hoverY = Math.sin(angle) * hoverRadius;
    const rotate = tiltRand * 18 - 9;
    return { baseX, baseY, hoverX, hoverY, rotate };
  };

  const handleMapHover = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    const HOVER_RADIUS = 6;
    let nearest: { location: string; dist: number } | null = null;
    positionedLocations.forEach((loc) => {
      const dx = loc.x - xPct;
      const dy = loc.y - yPct;
      const dist = Math.hypot(dx, dy);
      if (!nearest || dist < nearest.dist) {
        nearest = { location: loc.location, dist };
      }
    });
    if (nearest && nearest.dist <= HOVER_RADIUS) {
      setHoveredLocation(nearest.location);
    } else {
      setHoveredLocation(null);
    }
  };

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
  const activeLocation = hoveredLocation ?? selectedRegion;

  const shuffledMasonryPhotos = useMemo(
    () => seededShuffle(filteredPhotos, `masonry-${masonryShuffleSeed}`),
    [filteredPhotos, masonryShuffleSeed]
  );

  useEffect(() => {
    if (viewMode !== 'masonry') return;
    setMasonryShuffleSeed(Math.random().toString(36).slice(2, 10));
  }, [viewMode]);

  const markLoaded = (id: string) => {
    setLoadedMap((prev) => ({ ...prev, [id]: true }));
  };

  useEffect(() => {
    const ids = photos
      .filter((photo) => photo.id && !photo.imageUrl && !fullFetchInFlight.current.has(photo.id))
      .map((photo) => photo.id);
    if (ids.length === 0) return;

    let cancelled = false;
    const chunkSize = 20;
    const fetchFullUrls = async () => {
      setFullFetchError('');
      for (let i = 0; i < ids.length; i += chunkSize) {
        const chunk = ids.slice(i, i + chunkSize);
        chunk.forEach((id) => fullFetchInFlight.current.add(id));
        try {
          const { data, error } = await withTimeout(
            supabase.from('photos').select('id,image_url').in('id', chunk),
            20000
          );
          if (cancelled) return;
          if (error) {
            setFullFetchError(error.message);
            return;
          }
          setPhotos((prev) =>
            prev.map((photo) => {
              const match = (data ?? []).find((row: any) => row.id === photo.id);
              if (!match) return photo;
              return {
                ...photo,
                imageUrl: match.image_url ?? photo.imageUrl
              };
            })
          );
        } catch (err: any) {
          if (cancelled) return;
          setFullFetchError(err?.message ?? String(err));
          return;
        }
      }
    };

    fetchFullUrls();
    return () => {
      cancelled = true;
    };
  }, [photos, withTimeout]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const lastOrderIndex = photos[photos.length - 1]?.orderIndex;
      const baseQuery = supabase
        .from('photos')
        .select('id,title,thumbnail_url,category,album,location,date,latitude,longitude,map_x,map_y,order_index')
        .order('order_index', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });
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
          const thumbnailUrl = row.thumbnail_url ?? '';
          return {
            id: row.id,
            title: row.title ?? '',
            imageUrl: undefined,
            thumbnailUrl,
            category: row.category ?? '',
            album: row.album ?? '',
            location: row.location ?? '',
            date: row.date ?? '',
            coordinates: hasCoords ? { lat: Number(lat), lng: Number(lng) } : undefined,
            mapX: row.map_x !== null && row.map_x !== undefined ? Number(row.map_x) : null,
            mapY: row.map_y !== null && row.map_y !== undefined ? Number(row.map_y) : null,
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
        {fullFetchError ? <p className="text-xs text-stone-500 mb-4">Image preload warning: {fullFetchError}</p> : null}
        {loading ? (
          <div className="text-sm text-stone-400 flex items-center justify-center py-20">
            Loading<span className="loading-dots">...</span>
          </div>
        ) : viewMode === 'masonry' ? (
          <Masonry columnsCountBreakPoints={{350: 2, 768: 3}} gutter="24px">
            {shuffledMasonryPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => handlePhotoClick(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-lg"
              >
                {!loadedMap[photo.id] && (photo.imageUrl || photo.thumbnailUrl) ? (
                  <div className="absolute inset-0 bg-stone-900 text-stone-400 text-xs flex items-center justify-center">
                    Loading<span className="loading-dots">...</span>
                  </div>
                ) : null}
                {photo.imageUrl || photo.thumbnailUrl ? (
                  <img
                    src={photo.imageUrl || photo.thumbnailUrl}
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
                ) : (
                  <div className="w-full aspect-[3/4] bg-stone-900 border border-stone-800" />
                )}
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
            <div
              ref={mapRef}
              className="relative w-full h-[500px] md:h-[700px] bg-stone-950 rounded-lg overflow-hidden"
              onMouseMove={handleMapHover}
              onMouseLeave={() => setHoveredLocation(null)}
            >
              {/* Enhanced Pixel-style World Map SVG */}
              <WorldMapPixel />

              {/* Photo Previews at Locations */}
              {positionedLocations.map((loc) => {
                const { x, y } = loc;
                const displayPhotos = seededShuffle(loc.photos, loc.location).slice(0, 10);
                const baseVisible = 4;
                
                return (
                  <div
                    key={loc.location}
                    className="absolute"
                    style={{ 
                      left: `${x}%`, 
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: activeLocation === loc.location ? 400 : 1
                    }}
                  >
                    <button
                      onClick={() => {
                        setHoveredLocation(loc.location);
                        setSelectedRegion(loc.region);
                      }}
                      onMouseEnter={() => setHoveredLocation(loc.location)}
                      onMouseLeave={() => {
                        if (selectedRegion) return;
                        setHoveredLocation(null);
                      }}
                      className={`group relative transition-opacity ${activeLocation && activeLocation !== loc.location ? 'opacity-35' : 'opacity-100'}`}
                      aria-label={`View photos from ${loc.region}`}
                    >
                      {/* Photo cluster */}
                      <div className="relative">
                        <div className="absolute left-1/2 top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 shadow-[0_0_12px_rgba(255,255,255,0.35)]" />
                        {displayPhotos.map((photo, photoIndex) => {
                          const offset = getPileOffsets(loc.location, photoIndex, displayPhotos.length);
                          const isExtra = photoIndex >= baseVisible;
                          const clusterStyle = {
                            '--cluster-x': `${offset.baseX}px`,
                            '--cluster-y': `${offset.baseY}px`,
                            '--cluster-x-hover': `${offset.hoverX}px`,
                            '--cluster-y-hover': `${offset.hoverY}px`,
                            '--cluster-rot': `${offset.rotate}deg`
                          } as CSSProperties;
                          return (
                          <div
                            key={photo.id}
                            className={`absolute transition-all duration-300 [transform:translate(-50%,-50%)_translate(var(--cluster-x),var(--cluster-y))_rotate(var(--cluster-rot))] group-hover:[transform:translate(-50%,-50%)_translate(var(--cluster-x-hover),var(--cluster-y-hover))_rotate(var(--cluster-rot))] ${isExtra ? 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100' : ''}`}
                            style={{
                              left: '50%',
                              top: '50%',
                              zIndex: photoIndex,
                              ...clusterStyle
                            }}
                          >
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden border-2 border-white shadow-2xl relative">
                              {!loadedMap[photo.id] && (photo.imageUrl || photo.thumbnailUrl) ? (
                                <div className="absolute inset-0 bg-stone-900 text-stone-400 text-[10px] flex items-center justify-center">
                                  Loading<span className="loading-dots">...</span>
                                </div>
                              ) : null}
                              {photo.imageUrl || photo.thumbnailUrl ? (
                                <img
                                  src={photo.imageUrl || photo.thumbnailUrl}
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
                              ) : (
                                <div className="w-full h-full bg-stone-900" />
                              )}
                            </div>
                          </div>
                        )})}
                      </div>

                      {/* Location label on hover */}
                      <div className={`absolute -top-10 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap transition-opacity pointer-events-none shadow-lg z-[450] ${activeLocation === loc.location ? 'opacity-100' : 'opacity-0'}`}>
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
                          {!loadedMap[photo.id] && (photo.imageUrl || photo.thumbnailUrl) ? (
                            <div className="absolute inset-0 bg-stone-900 text-stone-400 text-[10px] flex items-center justify-center">
                              Loading<span className="loading-dots">...</span>
                            </div>
                          ) : null}
                          {photo.imageUrl || photo.thumbnailUrl ? (
                            <img
                              src={photo.imageUrl || photo.thumbnailUrl}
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
                          ) : (
                            <div className="w-full h-full bg-stone-900" />
                          )}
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
        {null}
      </section>
    </div>
  );
}
