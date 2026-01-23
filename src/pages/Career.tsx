import { useEffect, useMemo, useState } from 'react';
import { TimelineItem } from '../components/TimelineItem';
import { EXPERIENCE_CATEGORIES } from '../lib/constants';
import { fetchExperiences } from '../lib/data';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

export function Career() {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [descLoading, setDescLoading] = useState(true);

  useEffect(() => {
    fetchExperiences(EXPERIENCE_CATEGORIES.CAREER)
      .then(setRows)
      .catch((e) => setError(e.message ?? String(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('description')
        .eq('page', 'career')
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

  const items = useMemo(
    () =>
      rows.map((row) => ({
        role: row.title ?? '',
        company: row.company ?? '',
        location: row.location ?? '',
        time: row.time ?? '',
        startDate: row.start_date ?? '',
        endDate: row.end_date ?? 'Present',
        description: row.description ?? '',
        logo: row.logo ?? ''
      })),
    [rows]
  );
  const nav = useMemo(() => {
    return rows.map((row) => {
      const slug = String(row.company ?? '')
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-');
      return { slug, label: row.company ?? 'Untitled' };
    });
  }, [rows]);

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
      <section className="max-w-6xl mx-auto px-8 lg:px-16 pt-8 pb-6 border-b border-stone-200">
        <div className="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
          <div className="hidden lg:block" />
          <div className="max-w-2xl mx-auto lg:mx-0">
            <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
              Professional Experience
            </h1>
            <p
              className="text-sm text-stone-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
            />
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-8 lg:px-16 pt-8 pb-16">
        <div className="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
          {/* Left Side Menu */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <nav className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                {nav.map((n) => (
                  <a
                    key={n.slug}
                    href={`#${n.slug}`}
                    className="block text-[10px] font-light text-stone-300/50 hover:text-stone-900 transition-colors leading-snug"
                  >
                    {n.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          {/* Experiences */}
          <section className="max-w-2xl">
            {error ? (
              <p className="text-sm text-red-600 mb-6">
                {error}
              </p>
            ) : null}
            <div>
              {items.map((item, idx) => (
                <div key={nav[idx]?.slug ?? idx} id={nav[idx]?.slug ?? `item-${idx}`}>
                  <TimelineItem {...item} isLast={idx === items.length - 1} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

