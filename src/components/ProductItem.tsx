import { ExternalLink } from 'lucide-react';
import { fallbackFromDates } from '../lib/time';
import { formatHtmlForDisplay } from '../lib/html';

interface ProductItemProps {
  company: string;
  role: string;
  location: string;
  time?: string;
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
  time,
  startDate,
  endDate,
  description,
  logo,
  isLast = false,
  websiteUrl
}: ProductItemProps) {
  const timeText = time && time.trim() ? time : fallbackFromDates(startDate, endDate);
  const hasTime = Boolean(timeText);
  const hasLocation = Boolean(location);
  const normalizedWebsiteUrl = (() => {
    if (!websiteUrl) return "";
    if (/^https?:\/\//i.test(websiteUrl)) return websiteUrl;
    if (/^[\w.-]+\.[a-z]{2,}([/].*)?$/i.test(websiteUrl)) return `https://${websiteUrl}`;
    return "";
  })();
  const descriptionText = description
    ? description.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
    : '';
  const hasDescription = descriptionText.length > 0;

  const content = (
    <div className={`${!isLast ? 'pb-2 mb-2' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Company & Role */}
          <div className="mb-1">
            <h3 className="text-sm text-stone-900 tracking-tight">
              <span className="font-semibold">{company}</span>
              <span className="text-stone-400 mx-1.5">/</span>
              <span className="italic font-normal text-[11px] text-stone-600">{role}</span>
              {normalizedWebsiteUrl && (
                <ExternalLink className="inline-block w-3 h-3 ml-1.5 text-stone-400 group-hover:text-stone-600 transition-colors" />
              )}
            </h3>
          </div>

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mb-1">
            {hasTime ? <span>{timeText}</span> : null}
            {hasTime && hasLocation ? <span className="text-stone-300">|</span> : null}
            {hasLocation ? <span>{location}</span> : null}
          </div>

          {/* Description */}
          {hasDescription ? (
            <p
              className="text-xs text-stone-600 leading-relaxed max-w-xl"
              dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
            />
          ) : null}
        </div>

        {/* Logo */}
        {logo && (
          <div className="flex-shrink-0 w-14 h-14 rounded bg-stone-100 overflow-hidden">
            <img src={logo} alt={company} className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    </div>
  );

  if (normalizedWebsiteUrl) {
    return (
      <a
        href={normalizedWebsiteUrl}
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
