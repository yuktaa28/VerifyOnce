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
  chevron: "M7.5 4.5L13 10l-5.5 5.5",
  doc: "M5 2.5h7l3.5 3.5v11.5H5zM12 2.5V6h3.5M7.5 10h5M7.5 13h5",
  upload: "M10 13V3.5M6 7.5l4-4 4 4M3.5 13v3.5h13V13",
  list: "M7 5h10M7 10h10M7 15h10M3 5h.5M3 10h.5M3 15h.5",
  shield: "M10 2l7 2.5v5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5v-5L10 2z",
  help: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM7.8 7.8a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.6M10 14.3v.4",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cx("shrink-0", className)} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

// --- Status labels: text plus icon, never colour alone -------------------------------

const TONE_TAG = {
  ok: "border-ok-edge bg-ok-bg text-ok",
  bad: "border-bad-edge bg-bad-bg text-bad",
  warn: "border-warn-edge bg-warn-bg text-warn",
  info: "border-info-edge bg-info-bg text-info",
  plain: "border-edge bg-surface text-ink",
} as const;

const VERDICT_TAG: Record<Verdict, { tone: keyof typeof TONE_TAG; icon: IconName }> = {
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
      <Icon name={v.icon} />
      {prefix ? `${prefix} ` : ""}
      {L.verdict(verdict)}
    </span>
  );
}

const FACT_TAG: Record<string, { tone: keyof typeof TONE_TAG; icon: IconName }> = {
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
    <span lang="en" title={s.title} className={cx("inline-block rounded-[3px] border px-2 py-0.5 font-mono text-xs whitespace-nowrap", SOURCE_STYLE[s.kind])}>
      {s.label}
      <span className="sr-only">. {s.title}</span>
    </span>
  );
}

const APP_STATUS_TAG: Record<string, { tone: keyof typeof TONE_TAG; icon: IconName }> = {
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

type Tone = "info" | "success" | "warning" | "error";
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
    <div className={cx("flex gap-3 border border-l-[6px] px-4 py-3 text-ink", a.cls)} role={role ?? (tone === "error" ? "alert" : undefined)}>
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
    <p className="flex items-center gap-2 text-muted" role="status">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden="true" />
      {label ?? t("ui.loading")}
    </p>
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
  if (loading) return <Spinner label={label} />;
  return <>{children}</>;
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
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
              {i > 0 ? <Icon name="chevron" className="h-3.5 w-3.5 text-muted" /> : null}
              {last || !c.to ? (
                <span aria-current={last ? "page" : undefined} className="text-ink">
                  {c.label}
                </span>
              ) : (
                <Link to={c.to}>{c.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Grey band under the navigation: breadcrumb, the page's only h1, and a short lead. */
export function PageHeader({ crumbs, title, children }: { crumbs?: Crumb[]; title: string; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="border-b border-line bg-band">
      <div className="wrap py-5">
        {crumbs ? <Breadcrumbs items={[{ label: t("ui.home"), to: "/" }, ...crumbs]} /> : null}
        <h1 className={cx("text-3xl font-bold sm:text-[2.1rem]", crumbs && "mt-3")}>{title}</h1>
        {children ? <div className="mt-2 max-w-3xl text-lg text-muted">{children}</div> : null}
        <TranslationNote />
      </div>
    </div>
  );
}

/** A titled panel: a bordered box with a grey heading strip. */
export function Panel({ title, id, children, aside, className }: { title: string; id?: string; children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <section className={cx("panel", className)} aria-labelledby={id}>
      <div className="panel-head flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-xl font-bold">
          {title}
        </h2>
        {aside}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

/** Label-and-value rows, for summaries such as the case summary. */
export function SummaryList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1 py-2.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
          <dt className="font-semibold text-ink">{r.label}</dt>
          <dd className="min-w-0 text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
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
