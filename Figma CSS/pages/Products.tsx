import { ProductItem } from '../components/ProductItem';

export function Products() {
  const products = [
    {
      company: 'FinTech Platform',
      role: 'Active',
      location: '100K+ Users',
      startDate: 'Jan 2022',
      endDate: 'Present',
      description: 'Modern financial technology platform serving 100K+ users with real-time transaction processing, automated compliance, and multi-currency support.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1666723043169-22e29545675c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3Jrc3BhY2UlMjBkZXNrfGVufDF8fHx8MTc2ODc5NDk0Nnww&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Design System',
      role: 'Active',
      location: '15+ Teams',
      startDate: 'Jun 2021',
      endDate: 'Present',
      description: 'Comprehensive design system and component library adopted by 15+ product teams, reducing development time by 40% and ensuring brand consistency.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1742440710136-1976b1cad864?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGRlc2lnbiUyMHN0dWRpb3xlbnwxfHx8fDE3Njg3MTE5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Analytics Dashboard',
      role: 'Active',
      location: 'Enterprise',
      startDate: 'Mar 2020',
      endDate: 'Present',
      description: 'Real-time business intelligence platform with custom visualizations, automated reporting, and predictive analytics for enterprise clients.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1644088379091-d574269d422f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzY4NzIyNzc5fDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'Mobile Banking App',
      role: 'Active',
      location: 'App Store Featured',
      startDate: 'Aug 2019',
      endDate: 'Present',
      description: 'Consumer banking application with seamless UX, biometric authentication, and AI-powered financial insights. Featured in App Store top charts.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1567016376408-0226e4d0c1ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwaW50ZXJpb3IlMjBkZXNpZ258ZW58MXx8fHwxNjg3MTEyOTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'API Platform',
      role: 'In Progress',
      location: '10K+ Developers',
      startDate: 'Jan 2024',
      endDate: 'Present',
      description: 'Developer-first API platform with comprehensive documentation, SDKs in 5 languages, and 99.99% uptime SLA. Serving 10K+ developers.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1695067440629-b5e513976100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcmNoaXRlY3R1cmUlMjBidWlsZGluZ3xlbnwxfHx8fDE3Njg3NTE0NzJ8MA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      company: 'E-commerce Platform',
      role: 'In Progress',
      location: 'Modern Retail',
      startDate: 'Sep 2023',
      endDate: 'Present',
      description: 'Headless commerce solution with multi-channel support, inventory management, and integrated payment processing for modern retailers.',
      websiteUrl: 'https://example.com',
      logo: 'https://images.unsplash.com/photo-1662398960333-0115dfc69f0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMGNpdHklMjBzdHJlZXR8ZW58MXx8fHwxNzY4NzQyNjgzfDA&ixlib=rb-4.1.0&q=80&w=1080'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-6 border-b border-stone-200">
        <h1 className="text-xl font-semibold text-stone-900 mb-4 tracking-tight">
          Products & Projects
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
          A collection of products I've built, companies I've co-founded, 
          and projects I'm currently working on. Each represents a unique challenge 
          and opportunity to create value.
        </p>
      </section>

      <div className="relative">
        {/* Left Side Menu */}
        <div className="hidden lg:block fixed left-8 top-1/2 -translate-y-1/2 z-10">
          <nav className="space-y-4">
            <a 
              href="#fintech-platform" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              FinTech Platform
            </a>
            <a 
              href="#design-system" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Design System
            </a>
            <a 
              href="#analytics-dashboard" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Analytics Dashboard
            </a>
            <a 
              href="#mobile-banking" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              Mobile Banking App
            </a>
            <a 
              href="#api-platform" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              API Platform
            </a>
            <a 
              href="#ecommerce" 
              className="block text-xs text-stone-400 hover:text-stone-900 transition-colors"
            >
              E-commerce Platform
            </a>
          </nav>
        </div>

        {/* Projects List */}
        <section className="max-w-2xl mx-auto px-8 lg:px-16 pt-8 pb-16">
          <div>
            <div id="fintech-platform">
              <ProductItem {...products[0]} />
            </div>
            <div id="design-system">
              <ProductItem {...products[1]} />
            </div>
            <div id="analytics-dashboard">
              <ProductItem {...products[2]} />
            </div>
            <div id="mobile-banking">
              <ProductItem {...products[3]} />
            </div>
            <div id="api-platform">
              <ProductItem {...products[4]} />
            </div>
            <div id="ecommerce">
              <ProductItem {...products[5]} isLast />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}