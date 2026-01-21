import { ExternalLink } from 'lucide-react';

interface ProductItemProps {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  logo?: string;
  isLast?: boolean;
  websiteUrl?: string;
}

export function ProductItem({
  company,
  role,
  location,
  startDate,
  endDate,
  description,
  logo,
  isLast = false,
  websiteUrl
}: ProductItemProps) {
  const content = (
    <div className={`${!isLast ? 'pb-6 mb-6' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Company & Role */}
          <div className="mb-2">
            <h3 className="text-sm text-stone-900 tracking-tight">
              <span className="font-semibold">{company}</span>
              <span className="text-stone-400 mx-1.5">·</span>
              <span className="italic font-normal text-[11px] text-stone-600">{role}</span>
              {websiteUrl && (
                <ExternalLink className="inline-block w-3 h-3 ml-1.5 text-stone-400 group-hover:text-stone-600 transition-colors" />
              )}
            </h3>
          </div>
          
          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mb-2">
            <span>{startDate} – {endDate}</span>
            <span className="text-stone-300">•</span>
            <span>{location}</span>
          </div>

          {/* Description */}
          <p className="text-xs text-stone-600 leading-relaxed max-w-xl">
            {description}
          </p>
        </div>

        {/* Logo */}
        {logo && (
          <div className="flex-shrink-0 w-10 h-10 rounded bg-stone-100 overflow-hidden">
            <img src={logo} alt={company} className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    </div>
  );

  if (websiteUrl) {
    return (
      <a
        href={websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block group hover:opacity-75 transition-opacity"
      >
        {content}
      </a>
    );
  }

  return content;
}