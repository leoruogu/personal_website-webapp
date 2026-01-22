import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

import { Navigation } from "./components/Navigation";
import { RequireAuth } from "./components/RequireAuth";
import { Admin } from "./pages/Admin";
import { Auth } from "./pages/Auth";
import { Career } from "./pages/Career";
import { Home } from "./pages/Home";
import { OtherThings } from "./pages/OtherThings";
import { FineArtDetail } from "./pages/FineArtDetail";
import { FineArts } from "./pages/FineArts";
import { PhotoDetail } from "./pages/PhotoDetail";
import { Photography } from "./pages/Photography";
import { Products } from "./pages/Products";
import { supabase } from "./lib/supabase";

function Footer() {
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    const mergeLastUpdated = (value: string | null) => {
      if (!value) return;
      setLastUpdated((prev) => {
        if (!prev) return value;
        return new Date(value).getTime() > new Date(prev).getTime() ? value : prev;
      });
    };

    const readLastUpdated = () => {
      mergeLastUpdated(localStorage.getItem("admin_last_updated"));
    };
    readLastUpdated();

    const loadFromDatabase = async () => {
      try {
        const { data, error } = await supabase
          .from("page_content")
          .select("updated_at")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (!error && data?.updated_at) {
          mergeLastUpdated(String(data.updated_at));
        }
      } catch {
        // Swallow errors so the footer doesn't block rendering.
      }
    };
    loadFromDatabase();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === "admin_last_updated") {
        readLastUpdated();
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("admin-last-updated", readLastUpdated);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("admin-last-updated", readLastUpdated);
    };
  }, []);

  const formattedLastUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : null;

  return (
    <>
      <footer className="fixed bottom-0 left-0 right-0 border-t border-stone-200 bg-white/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-3">
          <div className="flex items-center justify-center gap-4 text-xs text-stone-400">
            <div className="text-xs text-stone-400">
              © {new Date().getFullYear()} All rights reserved.
            </div>
            {formattedLastUpdated ? (
              <div>Last updated: {formattedLastUpdated}</div>
            ) : null}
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
          <Route path="/career" element={<Career />} />
          <Route path="/products" element={<Products />} />
          <Route path="/other-things" element={<OtherThings />} />
          <Route path="/arts/fine-arts" element={<FineArts />} />
          <Route path="/arts/fine-arts/:id" element={<FineArtDetail />} />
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
