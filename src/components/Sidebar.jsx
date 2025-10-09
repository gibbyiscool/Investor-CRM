import React from "react";
import { NavLink } from "react-router-dom";

/**
 * Modern, collapsible sidebar for app navigation.
 *
 * Props:
 * - items: Array<{ to: string, label: string, icon?: ReactNode }>
 * - footer: ReactNode (optional) e.g., user/profile info
 * - initialCollapsed: boolean (optional)
 */
export default function Sidebar({ items = [], footer = null, initialCollapsed = false }) {
  const [collapsed, setCollapsed] = React.useState(initialCollapsed);
  const toggle = () => setCollapsed((v) => !v);

  return (
    <aside
      className={[
        "group/sidebar",
        "h-screen sticky top-0",
        "border-r border-neutral-800",
        "bg-neutral-950/95 backdrop-blur",
        "text-neutral-200",
        "transition-[width] duration-300 ease-in-out",
        collapsed ? "w-[76px]" : "w-64",
        "relative" // needed for bottom-pinned settings
      ].join(" ")}
    >
      {/* Header / Brand + Collapse */}
      <div className="flex items-center justify-between px-3 py-3">
        <div
          className={[
            "flex items-center gap-2 overflow-hidden",
            "transition-opacity duration-200",
            collapsed ? "opacity-0 pointer-events-none" : "opacity-100"
          ].join(" ")}
          aria-hidden={collapsed}
        >
          <Logo />
          <span className="font-semibold tracking-tight">Investor CRM</span>
        </div>

        <button
          onClick={toggle}
          className="ml-auto inline-flex items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 w-9 h-9"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <IconChevron
            className={[
              "transition-transform duration-300",
              collapsed ? "rotate-180" : "rotate-0"
            ].join(" ")}
          />
        </button>
      </div>

      {/* Nav */}
      <nav className="mt-2 px-2">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-2 py-2 text-sm",
                    "transition-colors",
                    isActive
                      ? "bg-neutral-800 text-white"
                      : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                  ].join(" ")
                }
                title={collapsed ? item.label : undefined}
              >
                <span className="shrink-0 inline-flex w-5 h-5 items-center justify-center">
                  {item.icon ?? <Dot />}
                </span>
                <span
                  className={[
                    "whitespace-nowrap transition-opacity duration-200",
                    collapsed ? "opacity-0 pointer-events-none" : "opacity-100"
                  ].join(" ")}
                  aria-hidden={collapsed}
                >
                  {item.label}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom area: optional footer (top) + pinned Settings (bottom) */}
      <div className="absolute inset-x-0 bottom-0">
        {footer ? (
          <div className="p-2 border-t border-neutral-800">
            <div
              className={[
                "flex items-center gap-2 text-sm text-neutral-300",
                collapsed ? "justify-center" : ""
              ].join(" ")}
            >
              {footer}
            </div>
          </div>
        ) : null}

        {/* Settings link (always visible, pinned at bottom) */}
        <div className={footer ? "border-t border-neutral-800" : ""}>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              [
                "m-2 mb-2 flex items-center gap-3 rounded-lg px-2 py-2 text-sm",
                "transition-colors",
                isActive
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
              ].join(" ")
            }
            title={collapsed ? "Settings" : undefined}
            aria-label="Settings"
          >
            <span className="shrink-0 inline-flex w-5 h-5 items-center justify-center">
              <IconSettings />
            </span>
            <span
              className={[
                "whitespace-nowrap transition-opacity duration-200",
                collapsed ? "opacity-0 pointer-events-none" : "opacity-100"
              ].join(" ")}
              aria-hidden={collapsed}
            >
              Settings
            </span>
          </NavLink>
        </div>
      </div>
    </aside>
  );
}

/* ---------- Minimal inline icons (no extra deps) ---------- */

function Logo() {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-cyan-400 text-black font-bold">
      I
    </span>
  );
}
export function IconPipeline({ className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 12h3" />
      <path d="M14 12h3" />
      <path d="M10 10l2 2-2 2" />
      <path d="M17 10l2 2-2 2" />
    </svg>
  );
}

function Dot() {
  return (
    <svg viewBox="0 0 8 8" className="w-2.5 h-2.5 fill-current opacity-70">
      <circle cx="4" cy="4" r="3" />
    </svg>
  );
}

function IconChevron({ className = "" }) {
  return (
    <svg
      className={"w-4 h-4 text-neutral-300 " + className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

/* New: Cogwheel icon for Settings */
export function IconSettings() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.07a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.07a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0A1.65 1.65 0 0 0 9 3.07V3a2 2 0 1 1 4 0v.07a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0c.2.47.66.8 1.18.86H21a2 2 0 1 1 0 4h-.07c-.52.06-.98.39-1.18.86Z" />
    </svg>
  );
}

/* Suggested page icons */
export function IconBoard() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="18" rx="2" />
      <rect x="14" y="3" width="7" height="8" rx="2" />
      <rect x="14" y="13" width="7" height="8" rx="2" />
    </svg>
  );
}
export function IconDirectory() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 6h5l2 2h11v10a2 2 0 0 1-2 2H3z" />
    </svg>
  );
}
export function IconInvestors() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-2a4 4 0 0 0-8 0v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
export function IconSequences() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16M4 12h10M4 17h7" />
    </svg>
  );
}
export function IconTasks() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5l-3-3V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}
