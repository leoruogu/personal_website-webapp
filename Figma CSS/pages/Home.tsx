import { Link } from 'react-router-dom';
import { Linkedin, Mail, ArrowUpRight } from 'lucide-react';
// import { Github, Twitter } from 'lucide-react'; // Uncomment and add to social links when ready

export function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section - Compact */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-16 pb-8">
        <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-6 mb-8">
          {/* Profile Picture */}
          <div className="flex-shrink-0 flex flex-col items-center gap-4">
            <img
              src="https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODc4Mjk1NHww&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Profile"
              className="w-32 h-32 md:w-28 md:h-28 rounded-full object-cover"
            />
            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-stone-600 hover:text-stone-900 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a 
                href="mailto:hello@example.com"
                className="text-stone-600 hover:text-stone-900 transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Hero Text */}
          <div className="space-y-3 flex-1">
            <h1 className="text-xl md:text-2xl font-semibold text-stone-900 tracking-tight">
              Builder, Investor, Creative
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              I build companies, invest in exceptional founders, and create things that 
              matter. Currently exploring the intersection of technology, design, and human experience.
            </p>
          </div>
        </div>
      </section>

      {/* Current & Recent Work */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pb-12">
        <h2 className="text-sm font-serif text-stone-900 mb-5 tracking-tight border-b border-stone-200 pb-2 text-[14px] font-normal not-italic no-underline font-bold">
          Current & Recent Work
        </h2>
        <div className="space-y-1.5">
          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[12px]">
              General Partner at <Link to="/finance" className="text-stone-900 hover:text-blue-600 transition-colors">Acme Ventures</Link>, investing in early-stage AI and developer tools
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>
          
          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[12px]">
              Building <Link to="/products" className="text-stone-900 hover:text-blue-600 transition-colors">FinTech Platform</Link> serving 100K+ users with real-time payments
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>

          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[13px]">
              Created <Link to="/products" className="text-stone-900 hover:text-blue-600 transition-colors">design system</Link> adopted by 15+ product teams across the organization
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>

          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[13px]">
              Hosting a weekly <Link to="/other" className="text-stone-900 hover:text-blue-600 transition-colors">podcast</Link> featuring conversations with builders and creatives
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>

          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[12px]">
              Exploring <Link to="/arts/photography" className="text-stone-900 hover:text-blue-600 transition-colors">analog photography</Link> and documenting urban landscapes on 35mm film
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>

          <div className="flex items-start gap-3">
            <span className="text-blue-600 mt-0.5">•</span>
            <p className="flex-1 text-stone-600 leading-relaxed text-[12px] font-bold font-normal">
              Creating <Link to="/arts/paintings" className="text-stone-900 hover:text-blue-600 transition-colors">abstract paintings</Link> that explore memory, place, and perception
            </p>
            <ArrowUpRight className="w-4 h-4 text-stone-400 hover:text-stone-900 transition-colors flex-shrink-0 mt-0.5" />
          </div>
        </div>
      </section>

      {/* Education & Background */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pb-20">
        <h2 className="text-xs font-semibold text-stone-900 mb-5 tracking-wider uppercase border-b border-stone-200 pb-2 text-[14px] font-bold">Education</h2>
        <div className="space-y-4">
          <div className="relative pl-8">
            <div className="absolute left-0 top-0 bottom-0 w-px border-l-2 border-dashed border-stone-300"></div>
            <div className="absolute left-0 top-2 w-2 h-2 -ml-[3px] rounded-full bg-white border-2 border-stone-400"></div>
            <h3 className="font-medium text-base text-stone-900 mb-0.5 text-[14px]">MBA, Business Administration</h3>
            <p className="text-sm text-stone-600 italic text-[12px]">Stanford Graduate School of Business</p>
            <p className="text-xs text-stone-500 mt-1">2015 – 2017</p>
            <p className="text-xs text-stone-600 mt-2 leading-relaxed max-w-lg">
              Focused on entrepreneurship, venture capital, and technology strategy. 
              Thesis on product-led growth in B2B SaaS companies.
            </p>
          </div>
          <div className="relative pl-8">
            <div className="absolute left-0 top-0 bottom-0 w-px border-l-2 border-dashed border-stone-300"></div>
            <div className="absolute left-0 top-2 w-2 h-2 -ml-[3px] rounded-full bg-white border-2 border-stone-400"></div>
            <h3 className="font-medium text-base text-stone-900 mb-0.5 text-[15px]">BS, Computer Science</h3>
            <p className="text-sm text-stone-600 italic text-[12px]">Massachusetts Institute of Technology</p>
            <p className="text-xs text-stone-500 mt-1">2011 – 2015</p>
            <p className="text-xs text-stone-600 mt-2 leading-relaxed max-w-lg">
              Concentrated in artificial intelligence and human-computer interaction. 
              Minor in design and media arts.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}