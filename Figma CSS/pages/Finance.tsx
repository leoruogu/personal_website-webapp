import { TimelineItem } from '../components/TimelineItem';

export function Finance() {
  const experiences = [
    {
      company: 'Acme Ventures',
      role: 'General Partner',
      location: 'San Francisco, CA',
      startDate: 'Jan 2022',
      endDate: 'Present',
      description: 'Leading early-stage investments in AI, fintech, and developer tools. Built portfolio of 25+ companies with $500M+ in follow-on funding. Focus on product-led growth companies with strong technical founders.',
      logo: 'https://images.unsplash.com/photo-1695067440629-b5e513976100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcmNoaXRlY3R1cmUlMjBidWlsZGluZ3xlbnwxfHx8fDE3Njg3NTE0NzJ8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'TechCorp Inc.',
      role: 'VP of Product',
      location: 'New York, NY',
      startDate: 'Jun 2019',
      endDate: 'Dec 2021',
      description: 'Led product organization of 50+ people across 8 product teams. Launched 3 major product lines generating $100M+ ARR. Established product-led growth motion and self-service onboarding, increasing conversion by 3x.',
      logo: 'https://images.unsplash.com/photo-1644088379091-d574269d422f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzY4NzIyNzc5fDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'StartupLabs',
      role: 'Co-Founder & CEO',
      location: 'San Francisco, CA',
      startDate: 'Mar 2017',
      endDate: 'May 2019',
      description: 'Founded and scaled B2B SaaS platform to 500+ enterprise customers and $10M ARR. Raised $15M Series A from tier-1 VCs. Successfully exited to TechCorp Inc. Led team of 40 across engineering, product, sales, and marketing.',
      logo: 'https://images.unsplash.com/photo-1742440710136-1976b1cad864?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGRlc2lnbiUyMHN0dWRpb3xlbnwxfHx8fDE3Njg3MTE5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Goldman Sachs',
      role: 'Investment Banking Analyst',
      location: 'New York, NY',
      startDate: 'Jul 2015',
      endDate: 'Aug 2017',
      description: 'Worked on M&A transactions and capital raises totaling $5B+ in deal value. Focused on technology and media sectors. Built financial models and conducted due diligence for strategic acquisitions.',
      logo: 'https://images.unsplash.com/photo-1666723043169-22e29545675c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3Jrc3BhY2UlMjBkZXNrfGVufDF8fHx8MTc2ODc5NDk0Nnww&ixlib=rb-4.1.0&q=80&w=1080'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-6 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Professional Experience
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
          A journey through finance, technology, and venture capital. 
          From investment banking to building companies to backing founders.
        </p>
      </section>

      <div className="relative">
        {/* Left Side Menu */}
        <div className="hidden lg:block fixed left-8 top-1/2 -translate-y-1/2 z-10">
          <nav className="space-y-4">
            <a 
              href="#acme-ventures" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Acme Ventures
            </a>
            <a 
              href="#techcorp" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              TechCorp
            </a>
            <a 
              href="#startuplabs" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              StartupLabs
            </a>
            <a 
              href="#goldman" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Goldman Sachs
            </a>
          </nav>
        </div>

        {/* Experiences */}
        <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-16">
          <div>
            <div id="acme-ventures">
              <TimelineItem {...experiences[0]} />
            </div>
            <div id="techcorp">
              <TimelineItem {...experiences[1]} />
            </div>
            <div id="startuplabs">
              <TimelineItem {...experiences[2]} />
            </div>
            <div id="goldman">
              <TimelineItem {...experiences[3]} isLast />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}