import { useEffect, useId, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { TEXT_SIZES, applyHighContrast, applyTextIndex, savedHighContrast, savedTextIndex, DEFAULT_TEXT_INDEX } from "../prefs";
import { Icon, cx } from "./ui";
import { useSystem } from "./status";

export const DEMO_NOTICE = "Synthetic data - demo only. Never upload real documents.";
export const DEPARTMENT = "Department of Citizen Services (Demo)";
export const PORTAL = "VerifyOnce Citizen Service Portal";
const TAGLINE = "Verify once. Reuse your verified documents for every scheme.";

declare const __LAST_UPDATED__: string;

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/citizen", label: "Citizen services", end: false },
  { to: "/console", label: "Officer console", end: false },
  { to: "/how-it-works", label: "How it works", end: true },
  { to: "/help", label: "Help", end: true },
];

/** The portal's own, fictional seal: a shield with a check mark. Not any real emblem. */
export function Seal({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Seal of the Department of Citizen Services (Demo): a shield with a check mark">
      <path d="M32 3l24 8.5v17C56 44 46 55.5 32 61 18 55.5 8 44 8 28.5v-17L32 3z" fill="var(--color-on-navy)" />
      <path d="M32 8.5l19 6.7v13.4C51 41 43 50.5 32 55.2 21 50.5 13 41 13 28.6V15.2l19-6.7z" fill="none" stroke="var(--color-navy)" strokeWidth="2" />
      <path d="M21 31.5l7.5 7.5L44 23.5" fill="none" stroke="var(--color-navy)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// --- Utility bar ----------------------------------------------------------------------

function UtilityBar() {
  const [size, setSize] = useState(savedTextIndex);
  const [high, setHigh] = useState(savedHighContrast);
  const langId = useId();

  const changeSize = (next: number) => {
    const clamped = Math.max(0, Math.min(TEXT_SIZES.length - 1, next));
    setSize(clamped);
    applyTextIndex(clamped);
  };
  const toggleContrast = () => {
    setHigh((v) => {
      applyHighContrast(!v);
      return !v;
    });
  };

  const tool = "inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] border border-on-navy-muted px-2 text-sm font-semibold disabled:opacity-50";
  const idle = "text-on-navy hover:bg-navy";
  const pressed = "bg-on-navy text-navy-deep";

  return (
    <div className="bg-navy-deep text-on-navy">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1.5 text-sm">
        <a
          href="#main"
          className="font-semibold text-on-navy hover:text-on-navy"
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById("main");
            main?.focus();
            main?.scrollIntoView();
          }}
        >
          Skip to main content
        </a>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div role="group" aria-label="Text size" className="flex items-center gap-1">
            <span className="mr-1 text-on-navy-muted" aria-hidden="true">
              Text size
            </span>
            <button type="button" className={cx(tool, idle)} onClick={() => changeSize(size - 1)} disabled={size === 0}>
              A-<span className="sr-only"> Decrease text size</span>
            </button>
            <button type="button" className={cx(tool, size === DEFAULT_TEXT_INDEX ? pressed : idle)} aria-pressed={size === DEFAULT_TEXT_INDEX} onClick={() => changeSize(DEFAULT_TEXT_INDEX)}>
              A<span className="sr-only"> Reset text size</span>
            </button>
            <button type="button" className={cx(tool, idle)} onClick={() => changeSize(size + 1)} disabled={size === TEXT_SIZES.length - 1}>
              A+<span className="sr-only"> Increase text size</span>
            </button>
            <span className="sr-only" role="status">
              Text size {TEXT_SIZES[size]}%
            </span>
          </div>
          <button type="button" className={cx(tool, high ? pressed : idle)} aria-pressed={high} onClick={toggleContrast}>
            <Icon name="shield" className="mr-1 h-3.5 w-3.5" />
            High contrast
          </button>
          <div className="flex items-center gap-1.5">
            <label htmlFor={langId} className="text-on-navy-muted">
              Language
            </label>
            <select
              id={langId}
              className="min-h-[36px] w-auto rounded-[3px] border border-on-navy-muted bg-navy-deep px-2 text-sm text-on-navy"
              defaultValue="en"
              aria-describedby={`${langId}-note`}
            >
              <option value="en">English</option>
              <option value="hi" disabled>
                Hindi (unavailable)
              </option>
              <option value="mr" disabled>
                Marathi (unavailable)
              </option>
              <option value="ta" disabled>
                Tamil (unavailable)
              </option>
            </select>
            <span id={`${langId}-note`} className="sr-only">
              Only English is available in this demo.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Notice, header, navigation -----------------------------------------------------

function NoticeBar() {
  return (
    <div className="sticky top-0 z-40 border-y border-notice-edge bg-notice-bg text-notice-ink" role="note" aria-label="Demo notice">
      <p className="wrap flex items-center justify-center gap-2 py-1.5 text-center font-semibold">
        <Icon name="alert" className="h-4 w-4" />
        <span>{DEMO_NOTICE}</span>
      </p>
    </div>
  );
}

function SiteHeader() {
  return (
    <header className="bg-navy text-on-navy">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 sm:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 text-on-navy no-underline hover:text-on-navy">
          <Seal className="h-11 w-11 shrink-0 sm:h-14 sm:w-14" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold tracking-wide text-on-navy-muted uppercase">{DEPARTMENT}</span>
            <span className="block text-xl leading-tight font-bold sm:text-2xl">{PORTAL}</span>
            <span className="block text-sm text-on-navy-muted">{TAGLINE}</span>
          </span>
        </Link>
        <span className="rounded-[3px] border-2 border-notice-edge bg-notice-bg px-2 py-0.5 text-xs font-bold tracking-wide text-notice-ink uppercase sm:px-3 sm:py-1 sm:text-sm">
          Demo environment
        </span>
      </div>
    </header>
  );
}

function MainNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cx(
      "block border-b-4 px-3 py-3 font-semibold no-underline md:py-3.5",
      isActive ? "border-accent text-ink" : "border-transparent text-ink hover:border-line hover:text-ink",
    );

  return (
    <nav aria-label="Main" className="border-b border-line bg-surface">
      <div className="wrap">
        <button
          type="button"
          className="btn btn-quiet my-2 md:hidden"
          aria-expanded={open}
          aria-controls="main-nav-list"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="list" />
          {open ? "Close menu" : "Menu"}
        </button>
        <ul id="main-nav-list" className={cx("flex-col md:flex md:flex-row md:gap-2", open ? "flex pb-2" : "hidden")}>
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

// --- Footer ---------------------------------------------------------------------------

const FOOTER_COLUMNS = [
  {
    title: "About this portal",
    links: [
      { to: "/how-it-works", label: "How it works" },
      { to: "/how-it-works#limitations", label: "Limitations" },
      { to: "/sitemap", label: "Sitemap" },
    ],
  },
  {
    title: "Services",
    links: [
      { to: "/citizen/apply", label: "Check eligibility and apply" },
      { to: "/citizen/upload", label: "Upload documents once" },
      { to: "/citizen/track", label: "Track your application" },
      { to: "/console", label: "Officer review" },
    ],
  },
  {
    title: "Help",
    links: [
      { to: "/help", label: "Help and FAQs" },
      { to: "/contact", label: "Contact (fictional)" },
    ],
  },
  {
    title: "Policies",
    links: [
      { to: "/accessibility", label: "Accessibility statement" },
      { to: "/privacy", label: "Privacy and responsible use" },
      { to: "/terms", label: "Terms of use" },
    ],
  },
];

function lastUpdated(): string {
  const d = new Date(`${__LAST_UPDATED__}T00:00:00`);
  return Number.isNaN(d.getTime()) ? __LAST_UPDATED__ : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function SystemStatus() {
  const { status, health, reachable } = useSystem();
  let parts: string[];
  if (reachable === false) parts = ["API unreachable: start the server, then reload this page"];
  else if (!status) parts = ["Checking…"];
  else {
    parts = [
      health?.status === "ok" ? "API up, database ok" : `API up, ${health?.database ?? "database unknown"}`,
      `model ${status.provider} · ${status.model}`,
      status.extraction_mode === "live" ? "extraction live" : "extraction cache first",
      `confidence ≥ ${status.confidence_cutoff.toFixed(2)}, sharpness ≥ ${status.image_quality_thresholds.min_sharpness}, contrast ≥ ${status.image_quality_thresholds.min_contrast}`,
      status.public_demo ? `public demo on (officer actions ${status.officer_actions_enabled ? "need the demo PIN" : "off"})` : "public demo off",
      `explanations ${status.explanations_enabled ? "on" : "off"}`,
      `uploads ${status.upload_limits.types.map((t) => t.toUpperCase()).join(" or ")} up to ${status.upload_limits.max_mb} MB`,
    ];
    if (status.extraction_mode === "live" && !status.provider_key_set) parts.splice(3, 0, "no API key: uploads go to officer review");
  }
  const ok = reachable !== false && health?.status === "ok";
  return (
    <section aria-labelledby="system-status" className="border-t border-on-navy-muted/40">
      <div className="wrap flex flex-wrap items-baseline gap-x-2 py-3 text-sm">
        <h2 id="system-status" className="font-bold text-on-navy">
          System status:
        </h2>
        <p className="text-on-navy-muted">
          <span className={cx("mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle", ok ? "bg-[#5fd38d]" : "bg-[#ffcf5c]")} aria-hidden="true" />
          {parts.join(" · ")}
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-12 bg-navy-deep text-on-navy">
      <div className="wrap grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-base font-bold text-on-navy">{col.title}</h2>
            <ul className="mt-2 space-y-1.5">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-on-navy hover:text-on-navy">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <SystemStatus />
      <div className="border-t border-on-navy-muted/40">
        <div className="wrap flex flex-col gap-1 py-4 text-sm text-on-navy-muted sm:flex-row sm:justify-between">
          <p>Content owned by {DEPARTMENT} - fictional, for demonstration only.</p>
          <p>Last updated: {lastUpdated()}</p>
        </div>
      </div>
    </footer>
  );
}

// --- Page frame ---------------------------------------------------------------------

export function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <UtilityBar />
      <NoticeBar />
      <SiteHeader />
      <MainNav />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
