import { fallbackFromDates } from '../lib/time';
import { formatHtmlForDisplay } from '../lib/html';

interface TimelineItemProps {
  company: string;
  role: string;
  location: string;
  time?: string;
  startDate: string;
  endDate: string;
  description: string;
  logo?: string;
  isLast?: boolean;
}

export function TimelineItem({
  company,
  role,
  location,
  time,
  startDate,
  endDate,
  description,
  logo,
  isLast = false
}: TimelineItemProps) {
  const timeText = time && time.trim() ? time : fallbackFromDates(startDate, endDate);
  const hasTime = Boolean(timeText);
  const hasLocation = Boolean(location);
  const descriptionText = description
    ? description.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
    : '';
  const hasDescription = descriptionText.length > 0;
  const spacingClass = isLast ? '' : 'pb-2 mb-2';
  const titleSpacingClass = 'mb-1';
  const metaSpacingClass = 'mb-1';

  return (
    <div className={spacingClass}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Company & Role */}
          <div className={titleSpacingClass}>
            <h3 className="text-sm text-stone-900 tracking-tight">
              <span className="font-semibold">{company}</span>
              <span className="text-stone-400 mx-1.5">/</span>
              <span className="italic font-normal text-[11px] text-stone-600">{role}</span>
            </h3>
          </div>

          {/* Meta info */}
          <div className={`flex flex-wrap items-center gap-2 text-[11px] text-stone-500 ${metaSpacingClass}`}>
            {hasTime ? <span>{timeText}</span> : null}
            {hasTime && hasLocation ? <span className="text-stone-300">|</span> : null}
            {hasLocation ? <span>{location}</span> : null}
          </div>

          {/* Description */}
          {hasDescription ? (
            <>
              <p
                className="text-xs text-stone-600 leading-relaxed max-w-xl timeline-description"
                dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(description) }}
              />
              <style>{`
                .timeline-description a::after {
                  content: '↗';
                  display: inline-block;
                  margin-left: 0.25rem;
                  font-size: 0.7em;
                  color: #a8a29e;
                }
              `}</style>
            </>
          ) : null}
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
}
