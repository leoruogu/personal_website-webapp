import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';
import { MapPin, X } from 'lucide-react';
import { WorldMapPixel } from '../components/WorldMapPixel';

interface Photo {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  album: string;
  location?: string;
  date?: string;
  coordinates?: { lat: number; lng: number };
}

export function Photography() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAlbum, setSelectedAlbum] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'map' | 'masonry'>('masonry');
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const photos: Photo[] = [
    {
      id: '1',
      title: 'Urban Portrait',
      imageUrl: 'https://images.unsplash.com/photo-1633273383903-48835656bb45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3J0cmFpdCUyMHBlcnNvbiUyMGJsYWNrJTIwd2hpdGV8ZW58MXx8fHwxNzY4ODAxMzUzfDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Portrait',
      album: 'New York, NY',
      location: 'New York, NY',
      date: '2024',
      coordinates: { lat: 40.7128, lng: -74.0060 }
    },
    {
      id: '2',
      title: 'Modern Architecture',
      imageUrl: 'https://images.unsplash.com/photo-1695067440629-b5e513976100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcmNoaXRlY3R1cmUlMjBtb2Rlcm4lMjBidWlsZGluZ3xlbnwxfHx8fDE3Njg3NTIxOTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Architecture',
      album: 'Los Angeles, CA',
      location: 'Los Angeles, CA',
      date: '2024',
      coordinates: { lat: 34.0522, lng: -118.2437 }
    },
    {
      id: '3',
      title: 'Street Scene',
      imageUrl: 'https://images.unsplash.com/photo-1598087216773-d02ad98034f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJlZXQlMjBwaG90b2dyYXBoeSUyMHVyYmFufGVufDF8fHx8MTc2ODc3ODQxNHww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Street',
      album: 'Tokyo, Japan',
      location: 'Tokyo, Japan',
      date: '2023',
      coordinates: { lat: 35.6762, lng: 139.6503 }
    },
    {
      id: '4',
      title: 'Mountain Vista',
      imageUrl: 'https://images.unsplash.com/photo-1600257729950-13a634d32697?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYW5kc2NhcGUlMjBzY2VuaWMlMjBuYXR1cmV8ZW58MXx8fHwxNzY4ODAxMzU2fDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Landscape',
      album: 'Patagonia, Chile',
      location: 'Patagonia, Chile',
      date: '2023',
      coordinates: { lat: -45.0, lng: -71.0 }
    },
    {
      id: '5',
      title: 'Abstract Forms',
      imageUrl: 'https://images.unsplash.com/photo-1661422966531-27545db2d32e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHBhdHRlcm5zJTIwdGV4dHVyZXxlbnwxfHx8fDE3Njg4MDEzNTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Abstract',
      album: 'Studio',
      date: '2024'
    },
    {
      id: '6',
      title: 'City Lights',
      imageUrl: 'https://images.unsplash.com/photo-1605702012553-e954fbde66eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuaWdodCUyMGNpdHklMjBsaWdodHN8ZW58MXx8fHwxNzY4NzMxNjE5fDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Street',
      album: 'Hong Kong',
      location: 'Hong Kong',
      date: '2023',
      coordinates: { lat: 22.3193, lng: 114.1694 }
    },
    {
      id: '7',
      title: 'Minimal Space',
      imageUrl: 'https://images.unsplash.com/photo-1550861959-108e43844b8e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwY29tcG9zaXRpb258ZW58MXx8fHwxNzY4NzU0NjQ1fDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Architecture',
      album: 'Studio',
      date: '2024'
    },
    {
      id: '8',
      title: 'Coastal Journey',
      imageUrl: 'https://images.unsplash.com/photo-1534443274343-c6200874852c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cmF2ZWwlMjBkZXN0aW5hdGlvbiUyMHNjZW5pY3xlbnwxfHx8fDE3Njg3NjgwMDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Landscape',
      album: 'Iceland',
      location: 'Iceland',
      date: '2023',
      coordinates: { lat: 64.9631, lng: -19.0208 }
    },
    {
      id: '9',
      title: 'Urban Geometry',
      imageUrl: 'https://images.unsplash.com/photo-1666723043169-22e29545675c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3Jrc3BhY2UlMjBkZXNrfGVufDF8fHx8MTc2ODc5NDk0Nnww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Architecture',
      album: 'Dubai, UAE',
      location: 'Dubai, UAE',
      date: '2024',
      coordinates: { lat: 25.2048, lng: 55.2708 }
    },
    {
      id: '10',
      title: 'Sunset Waves',
      imageUrl: 'https://images.unsplash.com/photo-1604580826165-2c7542834eb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHdhdmVzJTIwc3Vuc2V0fGVufDF8fHx8MTc2ODcxMjA3MXww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Landscape',
      album: 'California Coast',
      location: 'California Coast',
      date: '2024',
      coordinates: { lat: 36.7783, lng: -121.8 }
    },
    {
      id: '11',
      title: 'Design Studio',
      imageUrl: 'https://images.unsplash.com/photo-1742440710136-1976b1cad864?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGRlc2lnbiUyMHN0dWRpb3xlbnwxfHx8fDE3Njg3MTE5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Portrait',
      album: 'Studio',
      date: '2024'
    },
    {
      id: '12',
      title: 'Night Streets',
      imageUrl: 'https://images.unsplash.com/photo-1662398960333-0115dfc69f0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMGNpdHklMjBzdHJlZXR8ZW58MXx8fHwxNzY4NzQyNjgzfDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Street',
      album: 'Seoul, Korea',
      location: 'Seoul, Korea',
      date: '2023',
      coordinates: { lat: 37.5665, lng: 126.9780 }
    }
  ];

  const categories = ['All', ...Array.from(new Set(photos.map(p => p.category)))];
  const albums = ['All', ...Array.from(new Set(photos.map(p => p.album)))];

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

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <section className="max-w-5xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-700">
        <h1 className="text-xl font-semibold text-white mb-4 tracking-tight">
          Photography
        </h1>
        <p className="text-sm text-stone-400 leading-relaxed max-w-2xl mb-6">
          Shot on film. A collection of street photography, landscapes, and moments 
          captured on 35mm. Mostly Tri-X 400, developed at home.
        </p>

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
        {viewMode === 'masonry' ? (
          <Masonry columnsCountBreakPoints={{350: 2, 768: 3}} gutter="24px">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => handlePhotoClick(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-lg"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full h-auto transition-transform duration-500 group-hover:scale-105 select-none"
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
              {locations.map((loc, index) => {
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
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 border-white shadow-2xl">
                              <img
                                src={photo.imageUrl}
                                alt={photo.title}
                                className="w-full h-full object-cover select-none"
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
                          <img
                            src={photo.imageUrl}
                            alt={photo.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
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
      </section>
    </div>
  );
}