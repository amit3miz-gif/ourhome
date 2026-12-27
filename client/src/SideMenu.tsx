import { ChevronDown, Menu, X } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { NavLink, useLocation } from "react-router";

import IconButton from "./IconButton";
import { NAVIGATION, pageAt, type NavGroup, type NavPage } from "./navigation";

// From this width there is room for the menu beside the seven days of the schedule.
const wideScreen = window.matchMedia("(min-width: 1200px)");

export function useWideScreen(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      wideScreen.addEventListener("change", onChange);
      return () => wideScreen.removeEventListener("change", onChange);
    },
    () => wideScreen.matches,
  );
}

type PickProps = { onPick?: () => void };

function PageLink({ page, onPick }: PickProps & { page: NavPage }) {
  return (
    <li>
      {/* NavLink adds aria-current to the link of the open page. */}
      <NavLink to={page.path} end onClick={onPick}>
        <page.Icon aria-hidden />
        {page.label}
      </NavLink>
    </li>
  );
}

function Group({ group, onPick }: PickProps & { group: NavGroup }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => pageAt(pathname, group.pages) !== undefined);
  const listId = useId();

  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
        <group.Icon aria-hidden />
        {group.label}
        <ChevronDown className="chevron" aria-hidden />
      </button>
      <ul id={listId} hidden={!open}>
        {group.pages.map((page) => (
          <PageLink key={page.path} page={page} onPick={onPick} />
        ))}
      </ul>
    </li>
  );
}

function MenuLinks({ onPick }: PickProps) {
  return (
    <nav className="menu" aria-label="תפריט ראשי">
      <ul>
        {NAVIGATION.map((item) =>
          "pages" in item ? (
            <Group key={item.label} group={item} onPick={onPick} />
          ) : (
            <PageLink key={item.path} page={item} onPick={onPick} />
          ),
        )}
      </ul>
    </nav>
  );
}

const SIDEBAR_KEY = "sidebar";
const SIDEBAR_ID = "sidebar";

// Whether the sidebar of a wide screen is open. The choice is kept in this browser.
export function useSidebarOpen(): [boolean, () => void] {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) !== "closed";
    } catch {
      return true; // The browser does not allow saving.
    }
  });

  function toggle() {
    setOpen(!open);
    try {
      localStorage.setItem(SIDEBAR_KEY, open ? "closed" : "open");
    } catch {
      // It still works, until the site is loaded again.
    }
  }

  return [open, toggle];
}

// For a wide screen: beside the page, so the page is still in use while it is open.
export function Sidebar({ open }: { open: boolean }) {
  return (
    <aside id={SIDEBAR_ID} className="sidebar" hidden={!open}>
      <MenuLinks />
    </aside>
  );
}

export function SidebarButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <IconButton
      icon={Menu}
      label="תפריט צד"
      className="secondary"
      aria-expanded={open}
      aria-controls={SIDEBAR_ID}
      onClick={onToggle}
    />
  );
}

// For other screens: the hamburger button and the menu it opens over the page. The browser's <dialog> closes on
// Escape, moves the focus into the menu, keeps it there, and gives it back to the button.
export function MenuButton() {
  // Only for aria-expanded; the dialog itself knows whether it is open.
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();

  function show() {
    dialog.current!.showModal();
    setOpen(true);
  }

  function close() {
    dialog.current!.close();
    setOpen(false);
  }

  return (
    <>
      <IconButton
        icon={Menu}
        label="פתיחת התפריט"
        className="secondary"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
      />
      <dialog
        ref={dialog}
        id={dialogId}
        className="drawer"
        aria-label="תפריט"
        // Escape. The "close" event comes late, so the button would not know in time.
        onCancel={close}
        // The content fills the whole dialog, so the dialog itself is the target only outside it.
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="drawer-content">
          <MenuLinks onPick={close} />
          {/* Last, so that the menu opens with the focus on its first page. */}
          <IconButton icon={X} label="סגירת התפריט" className="drawer-close secondary" onClick={close} />
        </div>
      </dialog>
    </>
  );
}
