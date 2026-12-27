import { useEffect, useRef } from "react";
import { Navigate, useLocation, useNavigationType } from "react-router";

import { pageAt } from "./navigation";
import { MenuButton, Sidebar, SidebarButton, useSidebarOpen, useWideScreen } from "./SideMenu";

export default function App() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const isWide = useWideScreen();
  const [sidebarOpen, toggleSidebar] = useSidebarOpen();
  const heading = useRef<HTMLHeadingElement>(null);
  const page = pageAt(pathname);
  const shownPath = useRef(page?.path);

  useEffect(() => {
    if (!page) return;
    document.title = `${page.label} · OurHome`;
    // Not when the site has just been loaded.
    if (shownPath.current === page.path) return;
    shownPath.current = page.path;
    // Tells a screen reader which page was opened.
    heading.current?.focus({ preventScroll: true });
    // On "back" the browser returns to the old place by itself.
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [page, navigationType]);

  if (!page) return <Navigate to="/" replace />;
  return (
    <>
      <header className="site-header">
        {isWide ? <SidebarButton open={sidebarOpen} onToggle={toggleSidebar} /> : <MenuButton />}
        {/* A small copy of design/logo.png without the empty space around it. */}
        <img className="logo" src="/logo-header.png" alt="OurHome" width={400} height={144} />
      </header>
      <div className={isWide && sidebarOpen ? "with-sidebar" : undefined}>
        {isWide && <Sidebar open={sidebarOpen} />}
        <main>
          <h1 ref={heading} tabIndex={-1}>
            {page.title}
          </h1>
          {/* Loaded again on every visit, so it also shows changes from the other phone. */}
          <page.Page key={page.path} />
        </main>
      </div>
    </>
  );
}
