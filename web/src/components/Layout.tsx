import { useEffect, useId, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LANGUAGES, useI18n, type Lang } from "../i18n";
import { useLabels } from "../labels";
import { TEXT_SIZES, applyHighContrast, applyTextIndex, savedHighContrast, savedTextIndex, DEFAULT_TEXT_INDEX } from "../prefs";
import { Icon, cx, type IconName } from "./ui";
import { useSystem } from "./status";

/** English names, for the English-only officer console and document titles. */
export const DEPARTMENT = "Department of Citizen Services (Demo)";
export const PORTAL = "VerifyOnce Citizen Service Portal";

declare const __LAST_UPDATED__: string;

const CITIZEN_NAV: { to: string; key: string; end: boolean; icon: IconName }[] = [
  { to: "/", key: "nav.home", end: true, icon: "shield" },
  { to: "/citizen", key: "nav.citizen", end: false, icon: "people" },
  { to: "/how-it-works", key: "nav.how", end: true, icon: "info" },
  { to: "/help", key: "nav.help", end: true, icon: "help" },
];

/** The portal's own, fictional seal: a shield with a check mark. Not any real emblem. */
export function Seal({ className = "h-14 w-14" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={t("chrome.seal")}>
      <path d="M32 3l24 8.5v17C56 44 46 55.5 32 61 18 55.5 8 44 8 28.5v-17L32 3z" fill="var(--color-on-navy)" />
      <path d="M32 8.5l19 6.7v13.4C51 41 43 50.5 32 55.2 21 50.5 13 41 13 28.6V15.2l19-6.7z" fill="none" stroke="var(--color-navy)" strokeWidth="2" />
      <path d="M17.5 17.6L32 12.5l14.5 5.1" fill="none" stroke="var(--color-saffron)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21 32.5l7.5 7.5L44 24.5" fill="none" stroke="var(--color-navy)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// --- Utility bar ----------------------------------------------------------------------

function UtilityBar() {
  const { t, siteLang, setSiteLang, switching } = useI18n();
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

  const tool =
    "inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-[3px] border border-on-navy-muted/60 px-2 text-sm font-semibold transition-colors disabled:opacity-45";
  const idle = "text-on-navy hover:bg-on-navy/15";
  const pressed = "border-on-navy bg-on-navy text-navy-deep";

  return (
    <div className="on-dark bg-navy-deep text-on-navy">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-1.5 text-sm">
        <a
          href="#main"
          className="sr-only-focusable rounded-[3px] bg-on-navy px-2 py-1 font-semibold text-navy-deep no-underline hover:text-navy-deep"
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById("main");
            main?.focus();
            main?.scrollIntoView();
          }}
        >
          {t("chrome.skip")}
        </a>
        <p className="hidden items-center gap-2 text-on-navy-muted md:flex">
          <Icon name="info" className="h-3.5 w-3.5" />
          {t("chrome.utilityNote")}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div role="group" aria-label={t("chrome.textSize")} className="flex items-center gap-1">
            <span className="mr-1 inline-flex items-center gap-1.5 text-on-navy-muted" aria-hidden="true">
              <Icon name="text" className="h-4 w-4" />
              <span className="hidden sm:inline">{t("chrome.textSize")}</span>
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
          <button type="button" className={cx(tool, "gap-1.5", high ? pressed : idle)} aria-pressed={high} onClick={toggleContrast}>
            <Icon name="contrast" className="h-4 w-4" />
            {t("chrome.highContrast")}
          </button>
          <div className="flex items-center gap-1.5">
            <label htmlFor={langId} className="inline-flex items-center gap-1.5 text-on-navy-muted">
              <Icon name="globe" className="h-4 w-4" />
              {t("chrome.language")}
            </label>
            <select
              id={langId}
              className="min-h-[34px] w-auto rounded-[3px] border border-on-navy-muted/60 bg-navy-deep px-2 text-sm font-semibold text-on-navy"
              value={siteLang}
              aria-busy={switching || undefined}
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
    <div className="sticky top-0 z-40 border-b border-notice-edge bg-notice-bg text-notice-ink">
      <div className="wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-0 py-1 text-center sm:py-1.5">
        <p className="flex items-center gap-2 text-sm leading-snug font-semibold sm:text-base" role="note" aria-label={t("chrome.noticeLabel")}>
          <Icon name="alert" className="h-4 w-4" />
          <span>{t("chrome.notice")}</span>
        </p>
        <Link to="/privacy" className="text-xs font-semibold text-notice-ink hover:text-notice-ink sm:text-sm">
          {t("chrome.noticeMore")}
        </Link>
      </div>
    </div>
  );
}

function SiteHeader() {
  const { t } = useI18n();
  return (
    <header className="on-dark relative bg-navy text-on-navy">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 sm:py-5">
        <Link to="/" className="flex min-w-0 items-center gap-3.5 text-on-navy no-underline hover:text-on-navy sm:gap-4">
          <Seal className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" />
          <span className="min-w-0 border-l border-on-navy-muted/40 pl-3.5 sm:pl-4">
            <span className="block text-xs font-semibold tracking-[0.06em] text-on-navy-muted uppercase sm:text-sm">{t("chrome.department")}</span>
            <span className="block text-xl leading-tight font-bold sm:text-[1.7rem]">{t("chrome.portal")}</span>
            <span className="mt-0.5 hidden text-sm text-on-navy-muted sm:block">{t("chrome.tagline")}</span>
          </span>
        </Link>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-notice-edge bg-notice-bg px-2.5 py-1 text-xs font-bold tracking-wide text-notice-ink uppercase sm:text-sm">
            <Icon name="alert" className="h-3.5 w-3.5" />
            {t("chrome.demoEnvironment")}
          </span>
          <span className="text-xs text-on-navy-muted sm:text-sm">{t("chrome.demoSub")}</span>
        </div>
      </div>
      <div className="h-[3px] bg-saffron" aria-hidden="true" />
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
      "flex items-center gap-2 border-l-4 px-3 py-3 font-semibold no-underline md:border-l-0 md:border-b-[3px] md:px-3.5 md:py-3.5",
      isActive ? "border-accent bg-accent-soft text-accent-strong md:bg-transparent" : "border-transparent text-ink hover:border-line hover:bg-band hover:text-ink md:hover:bg-transparent",
    );

  return (
    <nav aria-label={t("nav.label")} className="border-b border-line bg-surface" style={{ boxShadow: "var(--shadow-card)" }}>
      <div className="wrap">
        <button
          type="button"
          className="btn btn-quiet my-2 md:hidden"
          aria-expanded={open}
          aria-controls="main-nav-list"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "cross" : "menu"} />
          {open ? t("nav.closeMenu") : t("nav.menu")}
        </button>
        <ul id="main-nav-list" className={cx("flex-col md:flex md:flex-row md:items-stretch md:gap-1", open ? "flex pb-3" : "hidden")}>
          {CITIZEN_NAV.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={linkClass}>
                <span className="text-muted md:hidden">
                  <Icon name={item.icon} />
                </span>
                {t(item.key)}
              </NavLink>
            </li>
          ))}
          <li className="mt-2 border-t border-line pt-2 md:mt-0 md:ml-auto md:flex md:items-center md:border-t-0 md:border-l md:pt-0 md:pl-3">
            <span className="block px-3 pb-1 text-xs font-bold tracking-wide text-muted uppercase md:hidden">{t("nav.forOfficers")}</span>
            <NavLink to="/console" className={linkClass}>
              <span className="text-muted">
                <Icon name="briefcase" />
              </span>
              {t("nav.officer")}
            </NavLink>
          </li>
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
    ],
  },
  {
    title: "footer.officer",
    links: [
      { to: "/console", key: "footer.link.officer" },
      { to: "/console?status=awaiting+officer+decision", key: "footer.link.awaiting" },
    ],
  },
  {
    title: "footer.help",
    links: [
      { to: "/help", key: "footer.link.help" },
      { to: "/accessibility", key: "footer.link.accessibility" },
      { to: "/contact", key: "footer.link.contact" },
    ],
  },
  {
    title: "footer.policies",
    links: [
      { to: "/privacy", key: "footer.link.privacy" },
      { to: "/terms", key: "footer.link.terms" },
    ],
  },
];

function SystemStatus() {
  const { t } = useI18n();
  const { status, health, reachable } = useSystem();
  let headline: string;
  let details: string[] = [];
  if (reachable === false) headline = t("status.unreachable");
  else if (!status) headline = t("status.checking");
  else {
    headline = health?.status === "ok" ? t("status.ok") : t("status.degraded", { problem: health?.database ?? "database unknown" });
    details = [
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
    if (status.extraction_mode === "live" && !status.provider_key_set) details.splice(2, 0, t("status.noKey"));
  }
  const ok = reachable !== false && health?.status === "ok";
  return (
    <section aria-labelledby="system-status" className="border-t border-on-navy-muted/25">
      <div className="wrap flex flex-col gap-2 py-3 text-sm md:flex-row md:items-start md:gap-4">
        <p className="flex shrink-0 items-center gap-2">
          <span className={cx("inline-block h-2.5 w-2.5 rounded-full", ok ? "bg-[#5fd38d]" : "bg-[#ffcf5c]")} aria-hidden="true" />
          <span id="system-status" className="font-semibold text-on-navy">
            {t("status.heading")}
          </span>
          <span className="text-on-navy">{headline}</span>
        </p>
        {details.length ? (
          <details className="group min-w-0 text-on-navy-muted">
            <summary className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] font-semibold text-on-navy-muted hover:text-on-navy">
              <Icon name="chevronDown" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
              {t("status.details")}
            </summary>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {details.map((d) => (
                <li key={d} className="before:mr-2 before:content-['·'] first:before:content-none">
                  {d}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </section>
  );
}

function Footer() {
  const { t, date } = useLabels();
  return (
    <footer className="on-dark mt-16 bg-navy-deep text-on-navy">
      <div className="h-[3px] bg-saffron" aria-hidden="true" />
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1.15fr_3fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-3">
            <Seal className="h-11 w-11 shrink-0" />
            <div>
              <p className="text-xs font-semibold tracking-wide text-on-navy-muted uppercase">{t("chrome.department")}</p>
              <p className="text-lg leading-tight font-bold">{t("chrome.portal")}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-on-navy-muted">{t("footer.blurb")}</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="text-sm font-bold tracking-wide text-on-navy uppercase">{t(col.title)}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-on-navy-muted no-underline hover:text-on-navy hover:underline">
                      {t(l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <SystemStatus />
      <div className="border-t border-on-navy-muted/25">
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
