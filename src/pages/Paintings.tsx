import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry from 'react-responsive-masonry';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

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
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState('');
  const [descLoading, setDescLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('paintings')
        .select('*')
        .order('order_index', { ascending: true });

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setPaintings(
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

  const handlePaintingClick = (painting: Painting) => {
    navigate(`/arts/paintings/${painting.id}`, { state: { painting } });
  };

  if (loading || descLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-stone-600">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="max-w-5xl mx-auto px-6 lg:px-12 pt-8 pb-8 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Fine Arts
        </h1>
        <p
          className="text-sm text-stone-600 leading-relaxed max-w-2xl"
          dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
        />
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {error ? <p className="text-sm text-red-600 mb-4">{error}</p> : null}
        <Masonry columnsCountBreakPoints={{ 350: 2, 768: 3 }} gutter="24px">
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
