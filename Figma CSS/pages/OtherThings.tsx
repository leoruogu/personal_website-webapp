import { ProductItem } from '../components/ProductItem';

export function OtherThings() {
  const projects = [
    {
      company: 'Weekend Podcast',
      role: 'Active',
      location: '50+ Episodes',
      startDate: 'Jan 2023',
      endDate: 'Present',
      description: 'Conversations with interesting people about their creative process, life philosophy, and unconventional ideas. 50+ episodes and counting.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1742440710136-1976b1cad864?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGRlc2lnbiUyMHN0dWRpb3xlbnwxfHx8fDE3Njg3MTE5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Generative Art Experiments',
      role: 'Ongoing',
      location: 'Creative Coding',
      startDate: 'Mar 2022',
      endDate: 'Present',
      description: 'Exploring the intersection of code and creativity. Using p5.js and Processing to create algorithmic art and visual experiments.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1644088379091-d574269d422f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzY4NzIyNzc5fDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Book Notes',
      role: 'Active',
      location: '200+ Books',
      startDate: 'Jan 2020',
      endDate: 'Present',
      description: 'Personal archive of book notes, highlights, and reflections. Over 200 books across philosophy, psychology, design, and business.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1567016376408-0226e4d0c1ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwaW50ZXJpb3IlMjBkZXNpZ258ZW58MXx8fHwxNzY4NzExMjkxfDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Analog Photography',
      role: 'Hobby',
      location: '35mm Film',
      startDate: 'Jun 2021',
      endDate: 'Present',
      description: 'Shooting on 35mm film cameras. A slower, more intentional approach to photography. Mostly street and landscape work.',
      websiteUrl: '/arts/photography',
      logo: 'https://images.unsplash.com/photo-1604580826165-2c7542834eb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHdhdmVzJTIwc3Vuc2V0fGVufDF8fHx8MTc2ODcxMjA3MXww&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Micro SaaS Experiments',
      role: 'Ongoing',
      location: 'Side Projects',
      startDate: 'Sep 2023',
      endDate: 'Present',
      description: 'Building tiny profitable software products as experiments. Learning through shipping and iterating quickly.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1666723043169-22e29545675c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3Jrc3BhY2UlMjBkZXNrfGVufDF8fHx8MTc2ODc5NDk0Nnww&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Weekly Newsletter',
      role: 'Active',
      location: '5K+ Subscribers',
      startDate: 'Aug 2022',
      endDate: 'Present',
      description: 'Thoughts on building, investing, and creating. Curated links, book recommendations, and personal reflections. 5K+ subscribers.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1695067440629-b5e513976100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcmNoaXRlY3R1cmUlMjBidWlsZGluZ3xlbnwxfHx8fDE3Njg3NTE0NzJ8MA&ixlib=rb-4.1.0&q=80&w=1080'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-6 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Other Things
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
          Side projects, experiments, and creative outlets. The things I do for fun, 
          learning, and exploration. No pressure, just curiosity and play.
        </p>
      </section>

      <div className="relative">
        {/* Left Side Menu */}
        <div className="hidden lg:block fixed left-8 top-1/2 -translate-y-1/2 z-10">
          <nav className="space-y-4">
            <a 
              href="#podcast" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Weekend Podcast
            </a>
            <a 
              href="#generative-art" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Generative Art
            </a>
            <a 
              href="#book-notes" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Book Notes
            </a>
            <a 
              href="#photography" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Analog Photography
            </a>
            <a 
              href="#micro-saas" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Micro SaaS
            </a>
            <a 
              href="#newsletter" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Weekly Newsletter
            </a>
          </nav>
        </div>

        {/* Projects List */}
        <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-16">
          <div>
            <div id="podcast">
              <ProductItem {...projects[0]} />
            </div>
            <div id="generative-art">
              <ProductItem {...projects[1]} />
            </div>
            <div id="book-notes">
              <ProductItem {...projects[2]} />
            </div>
            <div id="photography">
              <ProductItem {...projects[3]} />
            </div>
            <div id="micro-saas">
              <ProductItem {...projects[4]} />
            </div>
            <div id="newsletter">
              <ProductItem {...projects[5]} isLast />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}