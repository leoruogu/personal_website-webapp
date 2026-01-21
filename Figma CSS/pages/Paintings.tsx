import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';

interface Painting {
  id: string;
  title: string;
  year: string;
  medium: string;
  dimensions: string;
  imageUrl: string;
}

export function Paintings() {
  const navigate = useNavigate();
  
  const paintings: Painting[] = [
    {
      id: '1',
      title: 'Abstract Composition No. 12',
      year: '2024',
      medium: 'Oil on canvas',
      dimensions: '48 × 36 in',
      imageUrl: 'https://images.unsplash.com/photo-1644088379091-d574269d422f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzY4NzIyNzc5fDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: '2',
      title: 'Coastal Memory',
      year: '2023',
      medium: 'Acrylic on canvas',
      dimensions: '60 × 40 in',
      imageUrl: 'https://images.unsplash.com/photo-1604580826165-2c7542834eb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHdhdmVzJTIwc3Vuc2V0fGVufDF8fHx8MTc2ODcxMjA3MXww&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: '3',
      title: 'Urban Reflections',
      year: '2024',
      medium: 'Mixed media on panel',
      dimensions: '36 × 36 in',
      imageUrl: 'https://images.unsplash.com/photo-1695067440629-b5e513976100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcmNoaXRlY3R1cmUlMjBidWlsZGluZ3xlbnwxfHx8fDE3Njg3NTE0NzJ8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: '4',
      title: 'Mountain Light',
      year: '2023',
      medium: 'Oil on linen',
      dimensions: '72 × 48 in',
      imageUrl: 'https://images.unsplash.com/photo-1597434429739-2574d7e06807?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmUlMjBsYW5kc2NhcGUlMjBtb3VudGFpbnN8ZW58MXx8fHwxNzY4NzY1Mzk4fDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: '5',
      title: 'Interior Study',
      year: '2024',
      medium: 'Watercolor and ink',
      dimensions: '24 × 18 in',
      imageUrl: 'https://images.unsplash.com/photo-1567016376408-0226e4d0c1ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwaW50ZXJpb3IlMjBkZXNpZ258ZW58MXx8fHwxNzY4NzExMjkxfDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: '6',
      title: 'Night Passage',
      year: '2023',
      medium: 'Oil on canvas',
      dimensions: '48 × 60 in',
      imageUrl: 'https://images.unsplash.com/photo-1662398960333-0115dfc69f0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMGNpdHklMjBzdHJlZXR8ZW58MXx8fHwxNzY4NzQyNjgzfDA&ixlib=rb-4.1.0&q=80&w=1080'
    }
  ];

  const handlePaintingClick = (painting: Painting) => {
    navigate(`/arts/paintings/${painting.id}`, { state: { painting } });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="max-w-5xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Fine Arts
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
          Abstract explorations of memory, place, and perception. Working primarily 
          with acrylics on canvas to capture the ephemeral quality of lived experience.
        </p>
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        <Masonry columnsCountBreakPoints={{350: 2, 768: 3}} gutter="24px">
          {paintings.map((painting) => (
            <div
              key={painting.id}
              onClick={() => handlePaintingClick(painting)}
              className="group relative cursor-pointer overflow-hidden rounded-lg"
            >
              <img
                src={painting.imageUrl}
                alt={painting.title}
                className="w-full h-auto transition-transform duration-500 group-hover:scale-105 select-none"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-white text-sm font-medium mb-1">{painting.title}</h3>
                  <div className="flex flex-col gap-0.5 text-xs text-stone-300">
                    <span>{painting.year}</span>
                    <span>{painting.medium}</span>
                    <span>{painting.dimensions}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Masonry>
      </section>
    </div>
  );
}