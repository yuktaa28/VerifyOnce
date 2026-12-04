import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api";
import { sourceOf } from "../format";
import { TranslationNote, useI18n } from "../i18n";
import { useLabels } from "../labels";
import type { AppStatus, Fact, Verdict } from "../types";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// --- Data loading -------------------------------------------------------------------

export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const counter = useRef(0);

  const reload = useCallback(async () => {
    const run = ++counter.current;
    setLoading(true);
    try {
      const value = await load();
      if (run === counter.current) {
        setData(value);
        setError(null);
      }
    } catch (exc) {
      if (run === counter.current) setError(errorText(exc));
    } finally {
      if (run === counter.current) setLoading(false);
    }
  }, deps);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}

export function errorText(exc: unknown): string {
  if (exc instanceof ApiError) return exc.message;
  return "Something went wrong in the page. Reload and try again."; // translated on display via <Msg>
}

// --- Icons (decorative: the text next to them always carries the meaning) ------------

const ICONS = {
  check: "M4 10.5l4 4 8-9",
  cross: "M5 5l10 10M15 5L5 15",
  alert: "M10 3l8 14H2L10 3zm0 5v4m0 2.5v.5",
  clock: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM10 6v4.5l3 2",
  info: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM10 9v5m0-7.5v.5",
  person: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6.5 7.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5",
  people: "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 17c0-2.9 2.4-4.8 5.5-4.8S13 14.1 13 17M13 3.8a3 3 0 0 1 0 5.6M15.2 12.6c1.7.6 2.8 2 2.8 4.4",
  chevron: "M7.5 4.5L13 10l-5.5 5.5",
  chevronDown: "M4.5 7.5L10 13l5.5-5.5",
  arrow: "M3.5 10h13M11.5 5l5 5-5 5",
  doc: "M5 2.5h7l3.5 3.5v11.5H5zM12 2.5V6h3.5M7.5 10h5M7.5 13h5",
  docCheck: "M5 2.5h7l3.5 3.5v11.5H5zM12 2.5V6h3.5M7.5 12l2 2 3.5-4",
  upload: "M10 13V3.5M6 7.5l4-4 4 4M3.5 13v3.5h13V13",
  list: "M7 5h10M7 10h10M7 15h10M3 5h.5M3 10h.5M3 15h.5",
  menu: "M3 5.5h14M3 10h14M3 14.5h14",
  shield: "M10 2l7 2.5v5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5v-5L10 2z",
  shieldCheck: "M10 2l7 2.5v5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5v-5L10 2zM6.8 10l2.3 2.3 4.2-4.6",
  help: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM7.8 7.8a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.6M10 14.3v.4",
  search: "M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM12.5 12.5L17 17",
  globe: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM2.5 10h15M10 2.5c2 2 3 4.5 3 7.5s-1 5.5-3 7.5c-2-2-3-4.5-3-7.5s1-5.5 3-7.5z",
  contrast: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM10 2.5v15",
  text: "M3 15.5L7 4.5l4 11M4.4 12h5.2M12.5 15.5l2.75-7 2.75 7M13.4 13.3h3.7",
  briefcase: "M3 7h14v9.5H3zM7.5 7V4.5h5V7M3 11h14",
  scale: "M10 3v14M5.5 17h9M4 6h12M4 6l-2 5.5c0 1.2 1 2 2 2s2-.8 2-2L4 6zm12 0l-2 5.5c0 1.2 1 2 2 2s2-.8 2-2L16 6z",
  refresh: "M16 10a6 6 0 1 1-1.8-4.3M16 3.5v3.7h-3.7",
  megaphone: "M3 8v4h3l6 3.5v-11L6 8H3zM15 7.5a3 3 0 0 1 0 5M6 12l1 4.5h2.5L8.5 12",
  calendar: "M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v3.5M13 3v3.5",
  lock: "M5 9h10v8.5H5zM7 9V6.5a3 3 0 0 1 6 0V9",
  eye: "M1.8 10S4.8 4.5 10 4.5 18.2 10 18.2 10 15.2 15.5 10 15.5 1.8 10 1.8 10zM10 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  repeat: "M4 8.5V7a2.5 2.5 0 0 1 2.5-2.5H15M12.5 2l2.5 2.5L12.5 7M16 11.5V13a2.5 2.5 0 0 1-2.5 2.5H5M7.5 18L5 15.5 7.5 13",
  sort: "M6 3.5v13M3 13.5l3 3 3-3M14 16.5v-13M11 6.5l3-3 3 3",
  image: "M3 4h14v12H3zM3 13l4-4 3.5 3.5L13 10l4 4M13 7.5h.5",
  pending: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM6.5 10h.5M10 10h.5M13.5 10h.5",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cx("shrink-0", className)} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** An icon in a tinted square, for service cards and section headings. */
export function IconTile({ name, tone = "accent", size = "md" }: { name: IconName; tone?: "accent" | "teal" | "warn" | "navy"; size?: "sm" | "md" | "lg" }) {
  const tones = {
    accent: "bg-accent-soft text-accent",
    teal: "bg-teal-soft text-teal",
    warn: "bg-warn-bg text-warn",
    navy: "bg-navy text-on-navy",
  };
  const sizes = { sm: "h-8 w-8", md: "h-11 w-11", lg: "h-14 w-14" };
  const icons = { sm: "h-4 w-4", md: "h-5.5 w-5.5", lg: "h-7 w-7" };
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-md border border-transparent", tones[tone], sizes[size])} aria-hidden="true">
      <Icon name={name} className={icons[size]} />
    </span>
  );
}

// --- Status labels: text plus icon, never colour alone -------------------------------

export const TONE_TAG = {
  ok: "border-ok-edge bg-ok-bg text-ok",
  bad: "border-bad-edge bg-bad-bg text-bad",
  warn: "border-warn-edge bg-warn-bg text-warn",
  info: "border-info-edge bg-info-bg text-info",
  teal: "border-teal-edge bg-teal-soft text-teal",
  plain: "border-edge bg-surface text-ink",
} as const;
export type TagTone = keyof typeof TONE_TAG;

/** A generic status badge: an icon and words, in one of the semantic tones. */
export function Badge({ tone = "plain", icon, children, className }: { tone?: TagTone; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <span className={cx("tag", TONE_TAG[tone], className)}>
      {icon ? <Icon name={icon} className="h-3.5 w-3.5" /> : null}
      {children}
    </span>
  );
}

const VERDICT_TAG: Record<Verdict, { tone: TagTone; icon: IconName }> = {
  approve: { tone: "ok", icon: "check" },
  reject: { tone: "bad", icon: "cross" },
  needs_human_review: { tone: "warn", icon: "alert" },
};

export function VerdictBadge({ verdict, prefix }: { verdict: Verdict | null | undefined; prefix?: string }) {
  const L = useLabels();
  if (!verdict) return <span className="text-muted">—</span>;
  const v = VERDICT_TAG[verdict];
  return (
    <span className={cx("tag", TONE_TAG[v.tone])}>
      <Icon name={v.icon} className="h-3.5 w-3.5" />
      {prefix ? `${prefix} ` : ""}
      {L.verdict(verdict)}
    </span>
  );
}

const FACT_TAG: Record<string, { tone: TagTone; icon: IconName }> = {
  verified: { tone: "ok", icon: "check" },
  flagged: { tone: "warn", icon: "alert" },
  rejected: { tone: "bad", icon: "cross" },
  unverified: { tone: "plain", icon: "clock" },
};

export function FactStatusBadge({ status, reviewedBy }: { status: string; reviewedBy?: string | null }) {
  const L = useLabels();
  const f = FACT_TAG[status] ?? FACT_TAG.unverified;
  return (
    <span className={cx("tag text-xs", TONE_TAG[f.tone])}>
      <Icon name={f.icon} className="h-3.5 w-3.5" />
      {L.factStatus(status)}
      {reviewedBy ? <span className="font-normal"> · {reviewedBy}</span> : null}
    </span>
  );
}

const SOURCE_STYLE = {
  live: "border-accent bg-accent text-on-accent",
  cache: "border-accent bg-accent-soft text-accent-strong",
  seed: "border-dashed border-edge bg-surface text-muted",
  unknown: "border-line bg-band text-muted",
};

/** The live / cache / seed-fixture badge, with the model name. */
export function SourceBadge({ fact }: { fact: Pick<Fact, "source" | "extraction_source" | "extraction_model"> }) {
  const s = sourceOf(fact);
  return (
    <span lang="en" title={s.title} className={cx("source-badge inline-block max-w-full truncate rounded-[4px] border px-2 py-0.5 align-middle font-mono text-xs whitespace-nowrap", SOURCE_STYLE[s.kind])}>
      {s.label}
      <span className="sr-only">. {s.title}</span>
    </span>
  );
}

const APP_STATUS_TAG: Record<string, { tone: TagTone; icon: IconName }> = {
  "awaiting officer decision": { tone: "warn", icon: "clock" },
  "decided by officer": { tone: "info", icon: "person" },
  "decided automatically": { tone: "plain", icon: "check" },
};

export function AppStatusBadge({ status }: { status: AppStatus | string }) {
  const L = useLabels();
  const a = APP_STATUS_TAG[status] ?? { tone: "plain" as const, icon: "info" as const };
  return (
    <span className={cx("tag text-xs", TONE_TAG[a.tone])}>
      <Icon name={a.icon} className="h-3.5 w-3.5" />
      {L.appStatus(status)}
    </span>
  );
}

// --- Messages -----------------------------------------------------------------------

export type Tone = "info" | "success" | "warning" | "error";
const ALERT: Record<Tone, { cls: string; icon: IconName; word: string }> = {
  info: { cls: "border-info-edge bg-info-bg", icon: "info", word: "ui.alert.info" },
  success: { cls: "border-ok-edge bg-ok-bg", icon: "check", word: "ui.alert.success" },
  warning: { cls: "border-warn-edge bg-warn-bg", icon: "alert", word: "ui.alert.warning" },
  error: { cls: "border-bad-edge bg-bad-bg", icon: "cross", word: "ui.alert.error" },
};
const ALERT_TEXT: Record<Tone, string> = { info: "text-info", success: "text-ok", warning: "text-warn", error: "text-bad" };

export function Alert({ tone = "info", title, children, role }: { tone?: Tone; title?: ReactNode; children?: ReactNode; role?: string }) {
  const { t } = useI18n();
  const a = ALERT[tone];
  return (
    <div className={cx("flex gap-3 rounded-md border border-l-[5px] px-4 py-3 text-ink", a.cls)} role={role ?? (tone === "error" ? "alert" : undefined)}>
      <span className={cx("mt-0.5", ALERT_TEXT[tone])}>
        <Icon name={a.icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <span className="sr-only">{t(a.word)}: </span>
        {title ? <p className="font-bold">{title}</p> : null}
        {children ? <div className={title ? "mt-1" : undefined}>{children}</div> : null}
      </div>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <p className="flex items-center gap-2.5 text-muted" role="status">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden="true" />
      {label ?? t("ui.loading")}
    </p>
  );
}

/** Placeholder lines while a section loads, with the spinner's words for screen readers. */
export function LoadingBlock({ label, lines = 3 }: { label?: string; lines?: number }) {
  return (
    <div className="space-y-3">
      <Spinner label={label} />
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className="h-3.5 animate-pulse rounded bg-band" style={{ width: `${92 - i * 14}%` }} />
        ))}
      </div>
    </div>
  );
}

export function Loadable({ loading, error, children, label }: { loading: boolean; error: string | null; children: ReactNode; label?: string }) {
  const { t, msg } = useI18n();
  if (error) {
    const m = msg(error);
    return (
      <Alert tone="error" title={t("ui.loadFailed")}>
        <span lang={m.lang}>{m.text}</span>
      </Alert>
    );
  }
  if (loading) return <LoadingBlock label={label} />;
  return <>{children}</>;
}

/** Nothing to show yet: an icon, a sentence and, optionally, the next action. */
export function EmptyState({ icon = "info", title, children, action }: { icon?: IconName; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-md border border-dashed border-edge bg-canvas px-5 py-8 text-center">
      <IconTile name={icon} tone="accent" />
      <p className="mt-3 text-lg font-bold">{title}</p>
      {children ? <div className="mt-1 max-w-xl text-muted">{children}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

// --- Page structure -----------------------------------------------------------------

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t("ui.breadcrumb")} className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 ? <Icon name="chevron" className="h-3.5 w-3.5 text-muted" /> : null}
              {last || !c.to ? (
                <span aria-current={last ? "page" : undefined} className="font-semibold text-ink">
                  {c.label}
                </span>
              ) : (
                <Link to={c.to} className="text-accent">
                  {c.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The band under the navigation: breadcrumb, the page's only h1, a short lead, and actions. */
export function PageHeader({
  crumbs,
  title,
  children,
  eyebrow,
  icon,
  actions,
}: {
  crumbs?: Crumb[];
  title: string;
  children?: ReactNode;
  eyebrow?: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="border-b border-line bg-canvas">
      <div className="wrap py-6 sm:py-8">
        {crumbs ? <Breadcrumbs items={[{ label: t("ui.home"), to: "/" }, ...crumbs]} /> : null}
        <div className={cx("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", crumbs && "mt-4")}>
          <div className="flex min-w-0 items-start gap-4">
            {icon ? (
              <span className="hidden sm:block">
                <IconTile name={icon} tone="navy" size="lg" />
              </span>
            ) : null}
            <div className="min-w-0">
              {eyebrow ? <p className="eyebrow mb-1">{eyebrow}</p> : null}
              <h1 className="text-[1.85rem] font-bold tracking-[-0.01em] text-heading sm:text-[2.25rem]">{title}</h1>
              {children ? <div className="mt-2 max-w-3xl text-lg text-muted">{children}</div> : null}
            </div>
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
        </div>
        <TranslationNote />
      </div>
    </div>
  );
}

/** A titled panel: a bordered box with a heading strip. */
export function Panel({
  title,
  id,
  children,
  aside,
  className,
  icon,
  description,
  bodyClassName,
}: {
  title: string;
  id?: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
  icon?: IconName;
  description?: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <section className={cx("panel", className)} aria-labelledby={id}>
      <div className="panel-head flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          {icon ? <IconTile name={icon} size="sm" /> : null}
          <div className="min-w-0">
            <h2 id={id} className="text-lg font-bold text-heading sm:text-xl">
              {title}
            </h2>
            {description ? <p className="text-sm text-muted">{description}</p> : null}
          </div>
        </div>
        {aside}
      </div>
      <div className={cx("panel-body", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Label-and-value rows, for summaries such as the case summary. */
export function SummaryList({ rows, compact = false }: { rows: { label: string; value: ReactNode }[]; compact?: boolean }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map((r) => (
        <div key={r.label} className={cx("grid gap-1 py-2.5", compact ? "sm:grid-cols-[9rem_1fr] sm:gap-3" : "sm:grid-cols-[13rem_1fr] sm:gap-4")}>
          <dt className="text-sm font-semibold text-muted sm:text-base">{r.label}</dt>
          <dd className="min-w-0 text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A number with its label, for dashboards. */
export function StatTile({ label, value, tone = "plain", icon, note }: { label: string; value: ReactNode; tone?: "plain" | "warn" | "ok" | "info"; icon?: IconName; note?: ReactNode }) {
  const tones = {
    plain: "border-line bg-surface",
    warn: "border-warn-edge bg-warn-bg",
    ok: "border-ok-edge bg-ok-bg",
    info: "border-info-edge bg-info-bg",
  };
  const iconTone = { plain: "text-muted", warn: "text-warn", ok: "text-ok", info: "text-info" };
  return (
    <div className={cx("rounded-md border px-4 py-3.5", tones[tone])}>
      <dt className="flex items-center gap-2 text-sm font-semibold text-muted">
        {icon ? (
          <span className={iconTone[tone]}>
            <Icon name={icon} />
          </span>
        ) : null}
        {label}
      </dt>
      <dd className="mt-1 text-3xl font-bold text-ink tabular-nums">{value}</dd>
      {note ? <dd className="text-sm text-muted">{note}</dd> : null}
    </div>
  );
}

/** A short ordered progress line. Each step says in words whether it is done, current or still to come. */
export function Steps({ steps, label }: { steps: { label: string; state: "done" | "current" | "todo" | "skipped"; note?: ReactNode }[]; label: string }) {
  const { t } = useI18n();
  return (
    <ol aria-label={label} className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col sm:gap-0">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-3 sm:flex-col sm:gap-2 sm:pr-3">
          {i < steps.length - 1 ? <span aria-hidden="true" className={cx("absolute top-4 left-4 hidden h-0.5 w-full sm:block", s.state === "done" ? "bg-ok-edge" : "bg-line")} /> : null}
          <span
            aria-hidden="true"
            className={cx(
              "relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
              s.state === "done" && "border-ok-edge bg-ok-bg text-ok",
              s.state === "current" && "border-warn-edge bg-warn-bg text-warn",
              s.state === "todo" && "border-line bg-surface text-muted",
              s.state === "skipped" && "border-dashed border-line bg-surface text-muted",
            )}
          >
            {s.state === "done" ? <Icon name="check" className="h-4 w-4" /> : s.state === "current" ? <Icon name="clock" className="h-4 w-4" /> : i + 1}
          </span>
          <span className="min-w-0">
            <span className={cx("block font-semibold", s.state === "todo" || s.state === "skipped" ? "text-muted" : "text-ink")}>{s.label}</span>
            <span className="block text-sm text-muted">{t(`ui.step.${s.state}`)}</span>
            {s.note ? <span className="block text-sm text-muted">{s.note}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function RequiredNote() {
  const { t } = useI18n();
  const [before, after = ""] = t("ui.requiredNote").split("<req>*</req>");
  return (
    <p className="text-sm text-muted">
      {before}
      <span className="req">*</span>
      {after}
    </p>
  );
}

export function Req() {
  const { t } = useI18n();
  return (
    <>
      {" "}
      <span className="req" aria-hidden="true">
        *
      </span>
      <span className="sr-only"> {t("ui.required")}</span>
    </>
  );
}
