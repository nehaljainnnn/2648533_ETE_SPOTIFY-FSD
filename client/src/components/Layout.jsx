import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import TopBar from "./TopBar.jsx";
import MobileNav from "./MobileNav.jsx";
import PlayerBar from "./PlayerBar.jsx";
import Footer from "./Footer.jsx";
import DemoBanner from "./DemoBanner.jsx";

// Page frame: sidebar on the left, page content in the middle, player at the bottom
export default function Layout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();

  // Scroll the content back to the top when the page changes
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-full flex-col bg-black text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-brand focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <div className="flex min-h-0 flex-1 gap-2 p-0 md:p-2">
        <Sidebar />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="relative min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-linear-to-b from-[#1e3a2a] via-ink to-ink md:rounded-lg"
        >
          <TopBar />
          <DemoBanner />
          <div className="px-4 pb-10 md:px-8">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </div>
  );
}
