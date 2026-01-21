import { ExternalLink } from 'lucide-react';

interface ProjectCardProps {
  name: string;
  description: string;
  imageUrl?: string;
  websiteUrl?: string;
  status?: string;
  tags?: string[];
  variant?: 'default' | 'light';
}

export function ProjectCard({ 
  name, 
  description, 
  imageUrl, 
  websiteUrl, 
  status,
  tags,
  variant = 'default'
}: ProjectCardProps) {
  const normalizedWebsiteUrl =
    websiteUrl && !/^https?:\/\//i.test(websiteUrl) ? `https://${websiteUrl}` : websiteUrl;

  return (
    <div className={`group border rounded-lg overflow-hidden transition-all duration-200 hover:shadow-md ${
      variant === 'light' ? 'border-stone-100 bg-stone-50' : 'border-stone-200 bg-white'
    }`}>
      {imageUrl && (
        <div className="aspect-video overflow-hidden bg-stone-100">
          <img 
            src={imageUrl} 
            alt={name}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        </div>
      )}
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-sm text-stone-900">{name}</h3>
          {status && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              status === 'Active' 
                ? 'bg-green-100 text-green-700'
                : status === 'In Progress'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-stone-100 text-stone-600'
            }`}>
              {status}
            </span>
          )}
        </div>
        
        <p className="text-stone-600 text-xs leading-relaxed mb-4">
          {description}
        </p>

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map((tag) => (
              <span 
                key={tag}
                className="text-xs px-2 py-0.5 bg-stone-100 text-stone-600 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        
        {normalizedWebsiteUrl && (
          <a
            href={normalizedWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-stone-900 hover:opacity-70 transition-opacity"
          >
            Visit website
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
