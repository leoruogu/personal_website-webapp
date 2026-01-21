import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Finance } from './pages/Finance';
import { Products } from './pages/Products';
import { OtherThings } from './pages/OtherThings';
import { Photography } from './pages/Photography';
import { PhotoDetail } from './pages/PhotoDetail';
import { Paintings } from './pages/Paintings';
import { PaintingDetail } from './pages/PaintingDetail';
import { Admin } from './pages/Admin';
import { useState } from 'react';
import { Lock } from 'lucide-react';

function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Only show admin button on home page
  const isHomePage = location.pathname === '/';

  const handleAdminClick = () => {
    setShowPasswordPrompt(true);
    setPassword('');
    setError('');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      sessionStorage.setItem('admin_authenticated', 'true');
      navigate('/admin');
      setShowPasswordPrompt(false);
    } else {
      setError('Invalid password');
    }
  };

  return (
    <>
      {/* Password Prompt Modal */}
      {showPasswordPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-stone-900">Admin Access</h3>
              <button
                onClick={() => setShowPasswordPrompt(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900 mb-3"
                autoFocus
              />
              {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
              <button
                type="submit"
                className="w-full bg-stone-900 text-white py-2 rounded-lg hover:bg-stone-800 transition-colors"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-4">
          <div className="flex items-center justify-center gap-4">
            <div className="text-xs text-stone-400">
              © {new Date().getFullYear()} All rights reserved.
            </div>
            
            {/* REMOVE THIS BUTTON FOR PUBLIC SITE */}
            {isHomePage && (
              <button
                onClick={handleAdminClick}
                className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 transition-colors"
                title="Admin Access"
              >
                <Lock className="w-3 h-3" />
                Admin
              </button>
            )}
            {/* END REMOVE */}
          </div>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/products" element={<Products />} />
          <Route path="/other" element={<OtherThings />} />
          <Route path="/arts/paintings" element={<Paintings />} />
          <Route path="/arts/paintings/:id" element={<PaintingDetail />} />
          <Route path="/arts/photography" element={<Photography />} />
          <Route path="/arts/photography/:id" element={<PhotoDetail />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
        
        <Footer />
      </div>
    </Router>
  );
}