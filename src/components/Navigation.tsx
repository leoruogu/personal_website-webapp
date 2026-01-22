import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export function Navigation() {
  const location = useLocation();
  const [artsOpen, setArtsOpen] = useState(false);
  const artsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const isArtsActive = () => {
    return location.pathname.startsWith('/arts');
  };

  const handleArtsMouseEnter = () => {
    if (artsTimeoutRef.current) {
      clearTimeout(artsTimeoutRef.current);
    }
    setArtsOpen(true);
  };

  const handleArtsMouseLeave = () => {
    artsTimeoutRef.current = setTimeout(() => {
      setArtsOpen(false);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (artsTimeoutRef.current) {
        clearTimeout(artsTimeoutRef.current);
      }
    };
  }, []);

  return (
    <nav className="border-b border-stone-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-12">
        <div className="flex items-center justify-between h-14 md:h-16">
          {/* Logo / Name */}
          <Link 
            to="/" 
            className="font-semibold text-sm tracking-tight hover:opacity-70 transition-opacity hidden md:block"
          >
            Leo L.
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6 md:gap-10 mx-auto md:mx-0">
            <Link
              to="/"
              className={`text-xs transition-colors ${
                isActive('/') 
                  ? 'text-stone-900 font-medium' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Home
            </Link>
            
            <Link
              to="/products"
              className={`text-xs transition-colors ${
                isActive('/products') 
                  ? 'text-stone-900 font-medium' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Products
            </Link>

            <Link
              to="/career"
              className={`text-xs transition-colors ${
                isActive('/career')
                  ? 'text-stone-900 font-medium'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Career
            </Link>

            <Link
              to="/other-things"
              className={`text-xs transition-colors hidden sm:block ${
                isActive('/other-things')
                  ? 'text-stone-900 font-medium' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Other Things
            </Link>

            <Link
              to="/other-things"
              className={`text-xs transition-colors sm:hidden ${
                isActive('/other-things')
                  ? 'text-stone-900 font-medium' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Other
            </Link>

            {/* Arts Dropdown */}
            <div 
              className="relative"
              onMouseEnter={handleArtsMouseEnter}
              onMouseLeave={handleArtsMouseLeave}
            >
              <button
                className={`text-xs transition-colors flex items-center gap-1 ${
                  isArtsActive() 
                    ? 'text-stone-900 font-medium' 
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Arts
                <ChevronDown className="w-3 h-3" />
              </button>

              {artsOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 mt-2 bg-white border border-stone-200 rounded-lg shadow-lg py-2 min-w-[160px]">
                  <Link
                    to="/arts/fine-arts"
                    className="block px-4 py-2 text-xs text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
                  >
                    Fine Arts
                  </Link>
                  <Link
                    to="/arts/photography"
                    className="block px-4 py-2 text-xs text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
                  >
                    Photography
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
