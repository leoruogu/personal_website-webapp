import { useEffect, useMemo, useState } from 'react';
import { Linkedin, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay } from '../lib/html';

interface EducationItem {
  degree: string;
  school: string;
  year: string;
  description: string;
}

export function Home() {
  const [loading, setLoading] = useState(true);
  const [homeData, setHomeData] = useState<{
    bioTitle?: string;
    bioDescription?: string;
    work?: string[];
    education?: EducationItem[];
  }>({});
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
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

      try {
        const { data, error } = await withTimeout(
          supabase
            .from('home')
            .select('id,bio_title,bio_description,work,education')
            .limit(1)
            .maybeSingle(),
          10000
        );
        if (!isMounted) return;
        if (error) {
          setError(error.message);
          return;
        }
        if (data) {
          setHomeData({
            bioTitle: (data as any).bio_title ?? '',
            bioDescription: (data as any).bio_description ?? '',
            work: Array.isArray((data as any).work) ? (data as any).work : undefined,
            education: Array.isArray((data as any).education) ? (data as any).education : undefined
          });
        }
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

  const workItems = useMemo(() => homeData.work ?? [], [homeData.work]);
  const educationItems = useMemo(() => homeData.education ?? [], [homeData.education]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-stone-600">
        Loading...
      </div>
    );
  }

  const displayTitle = homeData.bioTitle || '';
  const displayDescription = homeData.bioDescription || '';

  return (
    <div className="min-h-screen">
      {/* Hero Section - Compact */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-16 pb-4">
        <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-6 mb-5">
          {/* Profile Picture */}
          <div className="flex-shrink-0 flex flex-col items-center gap-3 md:w-36 mt-2">
            <img
              src="/profile.jpg"
              alt="Profile"
              className="w-32 h-32 md:w-28 md:h-28 rounded-full object-cover border border-black"
            />
            {/* Social Links */}
            <div className="flex w-32 md:w-28 items-center justify-center gap-4 mt-1">
              <a
                href="https://www.linkedin.com/in/liuruogu/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-stone-600 hover:text-stone-900 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="mailto:liuruogu@g.ucla.edu"
                className="text-stone-600 hover:text-stone-900 transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Hero Text */}
          <div className="space-y-3 flex-1">
            {displayTitle ? (
              <h1 className="text-xl md:text-2xl font-semibold text-stone-900 tracking-tight">
                {displayTitle}
              </h1>
            ) : null}
            {displayDescription ? (
              <p
                className="text-sm text-stone-600 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: formatHtmlForDisplay(displayDescription)
                }}
              />
            ) : null}
          </div>
        </div>
        {error ? (
          <p className="text-xs text-red-600">
            Oh no! This website is down, please come back later to check it out :(
          </p>
        ) : null}
      </section>

      {/* Current & Recent Work */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pb-12">
        <h2 className="text-lg font-serif text-stone-900 mb-5 tracking-tight border-b border-stone-200 pb-2 font-bold">
          Current & Recent Work
        </h2>
        <div className="space-y-1.5">
          {workItems.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="mt-[0.4rem] inline-block h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
              <p
                className="flex-1 text-stone-600 leading-relaxed text-[13px] work-item"
                dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(item) }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Education & Background */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pb-20">
        <h2 className="text-xs font-semibold text-stone-900 mb-5 tracking-wider uppercase border-b border-stone-200 pb-2 text-[14px] font-bold">
          Education
        </h2>
        <div className="space-y-4">
          {educationItems.map((item, index) => (
            <div key={index} className="relative pl-8">
              <div className="absolute left-0 top-0 bottom-0 w-px border-l-2 border-dashed border-stone-300"></div>
              <div className="absolute left-0 top-2 w-2 h-2 -ml-[3px] rounded-full bg-white border-2 border-stone-400"></div>
              <h3 className="font-medium text-base text-stone-900 mb-0.5 text-[14px]">{item.degree}</h3>
              <p className="text-sm text-stone-600 italic text-[12px]">{item.school}</p>
              <p className="text-xs text-stone-500 mt-1">{item.year}</p>
              <div
                className="text-xs text-stone-600 mt-2 leading-relaxed max-w-lg"
                dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(item.description ?? '') }}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
