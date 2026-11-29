import { useEffect, useId, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LANGUAGES, useI18n, type Lang } from "../i18n";
import { useLabels } from "../labels";
import { TEXT_SIZES, applyHighContrast, applyTextIndex, savedHighContrast, savedTextIndex, DEFAULT_TEXT_INDEX } from "../prefs";
import { Icon, cx } from "./ui";
import { useSystem } from "./status";

/** English names, for the English-only officer console and document titles. */
export const DEPARTMENT = "Department of Citizen Services (Demo)";
export const PORTAL = "VerifyOnce Citizen Service Portal";

declare const __LAST_UPDATED__: string;

const NAV = [
  { to: "/", key: "nav.home", end: true },
  { to: "/citizen", key: "nav.citizen", end: false },
  { to: "/console", key: "nav.officer", end: false },
  { to: "/how-it-works", key: "nav.how", end: true },
  { to: "/help", key: "nav.help", end: true },
];

/** The portal's own, fictional seal: a shield with a check mark. Not any real emblem. */
export function Seal({ className = "h-14 w-14" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={t("chrome.seal")}>
      <path d="M32 3l24 8.5v17C56 44 46 55.5 32 61 18 55.5 8 44 8 28.5v-17L32 3z" fill="var(--color-on-navy)" />
      <path d="M32 8.5l19 6.7v13.4C51 41 43 50.5 32 55.2 21 50.5 13 41 13 28.6V15.2l19-6.7z" fill="none" stroke="var(--color-navy)" strokeWidth="2" />
      <path d="M21 31.5l7.5 7.5L44 23.5" fill="none" stroke="var(--color-navy)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// --- Utility bar ----------------------------------------------------------------------

function UtilityBar() {
  const { t, siteLang, setSiteLang } = useI18n();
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
          {t("chrome.skip")}
        </a>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div role="group" aria-label={t("chrome.textSize")} className="flex items-center gap-1">
            <span className="mr-1 text-on-navy-muted" aria-hidden="true">
              {t("chrome.textSize")}
            </span>
            <button type="button" className={cx(tool, idle)} onClick={() => changeSize(size - 1)} disabled={size === 0}>
              A-<span className="sr-only"> {t("chrome.textSmaller")}</span>
            </button>
            <button type="button" className={cx(tool, size === DEFAULT_TEXT_INDEX ? pressed : idle)} aria-pressed={size === DEFAULT_TEXT_INDEX} onClick={() => changeSize(DEFAULT_TEXT_INDEX)}>
              A<span className="sr-only"> {t("chrome.textReset")}</span>
            </button>
            <button type="button" className={cx(tool, idle)} onClick={() => changeSize(size + 1)} disabled={size === TEXT_SIZES.length - 1}>
              A+<span className="sr-only"> {t("chrome.textBigger")}</span>
            </button>
            <span className="sr-only" role="status">
              {t("chrome.textSizeStatus", { size: TEXT_SIZES[size] })}
            </span>
          </div>
          <button type="button" className={cx(tool, high ? pressed : idle)} aria-pressed={high} onClick={toggleContrast}>
            <Icon name="shield" className="mr-1 h-3.5 w-3.5" />
            {t("chrome.highContrast")}
          </button>
          <div className="flex items-center gap-1.5">
            <label htmlFor={langId} className="text-on-navy-muted">
              {t("chrome.language")}
            </label>
            <select
              id={langId}
              className="min-h-[36px] w-auto rounded-[3px] border border-on-navy-muted bg-navy-deep px-2 text-sm text-on-navy"
              value={siteLang}
              onChange={(e) => setSiteLang(e.target.value as Lang)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Notice, header, navigation -----------------------------------------------------

function NoticeBar() {
  const { t } = useI18n();
  return (
    <div className="sticky top-0 z-40 border-y border-notice-edge bg-notice-bg text-notice-ink" role="note" aria-label={t("chrome.noticeLabel")}>
      <p className="wrap flex items-center justify-center gap-2 py-1.5 text-center font-semibold">
        <Icon name="alert" className="h-4 w-4" />
        <span>{t("chrome.notice")}</span>
      </p>
    </div>
  );
}

function SiteHeader() {
  const { t } = useI18n();
  return (
    <header className="bg-navy text-on-navy">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 sm:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 text-on-navy no-underline hover:text-on-navy">
          <Seal className="h-11 w-11 shrink-0 sm:h-14 sm:w-14" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold tracking-wide text-on-navy-muted uppercase">{t("chrome.department")}</span>
            <span className="block text-xl leading-tight font-bold sm:text-2xl">{t("chrome.portal")}</span>
            <span className="block text-sm text-on-navy-muted">{t("chrome.tagline")}</span>
          </span>
        </Link>
        <span className="rounded-[3px] border-2 border-notice-edge bg-notice-bg px-2 py-0.5 text-xs font-bold tracking-wide text-notice-ink uppercase sm:px-3 sm:py-1 sm:text-sm">
          {t("chrome.demoEnvironment")}
        </span>
      </div>
    </header>
  );
}

function MainNav() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cx(
      "block border-b-4 px-3 py-3 font-semibold no-underline md:py-3.5",
      isActive ? "border-accent text-ink" : "border-transparent text-ink hover:border-line hover:text-ink",
    );

  return (
    <nav aria-label={t("nav.label")} className="border-b border-line bg-surface">
      <div className="wrap">
        <button
          type="button"
          className="btn btn-quiet my-2 md:hidden"
          aria-expanded={open}
          aria-controls="main-nav-list"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="list" />
          {open ? t("nav.closeMenu") : t("nav.menu")}
        </button>
        <ul id="main-nav-list" className={cx("flex-col md:flex md:flex-row md:flex-wrap md:gap-2", open ? "flex pb-2" : "hidden")}>
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={linkClass}>
                {t(item.key)}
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
    title: "footer.about",
    links: [
      { to: "/how-it-works", key: "footer.link.how" },
      { to: "/how-it-works#limitations", key: "footer.link.limitations" },
      { to: "/sitemap", key: "footer.link.sitemap" },
    ],
  },
  {
    title: "footer.services",
    links: [
      { to: "/citizen/apply", key: "footer.link.apply" },
      { to: "/citizen/upload", key: "footer.link.upload" },
      { to: "/citizen/track", key: "footer.link.track" },
      { to: "/console", key: "footer.link.officer" },
    ],
  },
  {
    title: "footer.help",
    links: [
      { to: "/help", key: "footer.link.help" },
      { to: "/contact", key: "footer.link.contact" },
    ],
  },
  {
    title: "footer.policies",
    links: [
      { to: "/accessibility", key: "footer.link.accessibility" },
      { to: "/privacy", key: "footer.link.privacy" },
      { to: "/terms", key: "footer.link.terms" },
    ],
  },
];

function SystemStatus() {
  const { t } = useI18n();
  const { status, health, reachable } = useSystem();
  let parts: string[];
  if (reachable === false) parts = [t("status.unreachable")];
  else if (!status) parts = [t("status.checking")];
  else {
    parts = [
      health?.status === "ok" ? t("status.ok") : t("status.degraded", { problem: health?.database ?? "database unknown" }),
      t("status.model", { provider: status.provider, model: status.model }),
      t(status.extraction_mode === "live" ? "status.live" : "status.cache"),
      t("status.checks", {
        cutoff: status.confidence_cutoff.toFixed(2),
        sharpness: status.image_quality_thresholds.min_sharpness,
        contrast: status.image_quality_thresholds.min_contrast,
      }),
      status.public_demo ? t(status.officer_actions_enabled ? "status.publicOn" : "status.publicOnOff") : t("status.publicOff"),
      t(status.explanations_enabled ? "status.explanationsOn" : "status.explanationsOff"),
      t("status.uploads", { types: status.upload_limits.types.map((x) => x.toUpperCase()).join(t("status.or")), mb: status.upload_limits.max_mb }),
    ];
    if (status.extraction_mode === "live" && !status.provider_key_set) parts.splice(3, 0, t("status.noKey"));
  }
  const ok = reachable !== false && health?.status === "ok";
  return (
    <section aria-labelledby="system-status" className="border-t border-on-navy-muted/40">
      <div className="wrap flex flex-wrap items-baseline gap-x-2 py-3 text-sm">
        <h2 id="system-status" className="font-bold text-on-navy">
          {t("status.heading")}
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
  const { t, date } = useLabels();
  return (
    <footer className="mt-12 bg-navy-deep text-on-navy">
      <div className="wrap grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-base font-bold text-on-navy">{t(col.title)}</h2>
            <ul className="mt-2 space-y-1.5">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-on-navy hover:text-on-navy">
                    {t(l.key)}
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
          <p>{t("footer.owned", { department: t("chrome.department") })}</p>
          <p>{t("footer.updated", { date: date(__LAST_UPDATED__) })}</p>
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

/** document.title for a page: "<page> · <portal>", in the page's language. */
export function usePageTitle(title: string) {
  const { t } = useI18n();
  const portal = t("chrome.portal");
  useEffect(() => {
    document.title = `${title} · ${portal}`;
  }, [title, portal]);
}
