import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import { Navigation } from "./components/Navigation";
import { RequireAuth } from "./components/RequireAuth";
import { Admin } from "./pages/Admin";
import { Auth } from "./pages/Auth";
import { Finance } from "./pages/Finance";
import { Home } from "./pages/Home";
import { OtherThings } from "./pages/OtherThings";
import { PaintingDetail } from "./pages/PaintingDetail";
import { Paintings } from "./pages/Paintings";
import { PhotoDetail } from "./pages/PhotoDetail";
import { Photography } from "./pages/Photography";
import { Products } from "./pages/Products";

function Footer() {
  return (
    <>
      <footer className="fixed bottom-0 left-0 right-0 border-t border-stone-200 bg-white/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-3">
          <div className="flex items-center justify-center gap-4">
            <div className="text-xs text-stone-400">
              © {new Date().getFullYear()} All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/products" element={<Products />} />
          <Route path="/other-things" element={<OtherThings />} />
          <Route path="/arts/paintings" element={<Paintings />} />
          <Route path="/arts/paintings/:id" element={<PaintingDetail />} />
          <Route path="/arts/photography" element={<Photography />} />
          <Route path="/arts/photography/:id" element={<PhotoDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
