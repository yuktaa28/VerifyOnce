import { Link } from "react-router-dom";
import { api } from "../api";
import { DOCUMENT_TYPES } from "../format";
import { usePageTitle } from "../components/Layout";
import { Icon, IconTile, cx, useAsync, type IconName } from "../components/ui";
import { T, TranslationNote } from "../i18n";
import { useLabels } from "../labels";
import type { Scheme } from "../types";

/** The citizen services offered from the home page. The officer console is kept apart. */
const SERVICES: { to: string; key: string; icon: IconName }[] = [
  { to: "/citizen/apply", key: "apply", icon: "docCheck" },
  { to: "/citizen/upload", key: "upload", icon: "upload" },
  { to: "/citizen/track", key: "track", icon: "clock" },
];

const NOTICES = [
  { date: "2026-11-28", key: "home.notice.1", tag: "home.noticeTag.notice", icon: "info" as const },
  { date: "2026-11-27", key: "home.notice.2", tag: "home.noticeTag.scheme", icon: "megaphone" as const },
  { date: "2026-11-26", key: "home.notice.3", tag: "home.noticeTag.scheme", icon: "megaphone" as const },
  { date: "2026-11-25", key: "home.notice.4", tag: "home.noticeTag.maintenance", icon: "calendar" as const },
];

const DOC_ICON: Record<string, IconName> = { identity_card: "person", income_certificate: "doc", marksheet: "list" };

/** One verified profile feeding several applications: the idea of the portal, drawn from real data. */
function ReuseDiagram() {
  const L = useLabels();
  const { t } = L;
  const schemes = useAsync<Scheme[]>(() => api.schemes(), []);
  const list = schemes.data ?? [];

  const column = "flex min-w-0 flex-col gap-2";
  const heading = "text-xs font-bold tracking-wide text-muted uppercase";
  return (
    <figure className="card @container min-w-0 overflow-hidden" aria-labelledby="reuse-caption">
      <figcaption id="reuse-caption" className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-3 font-semibold text-heading sm:px-5">
        <Icon name="repeat" className="h-4.5 w-4.5 text-teal" />
        {t("home.flow.caption")}
      </figcaption>
      <div className="grid items-center gap-3 p-4 sm:p-5 @min-[36rem]:grid-cols-[1fr_auto_1.05fr_auto_1.15fr]">
        <div className={column}>
          <p className={heading}>{t("home.flow.docs")}</p>
          <ul className="grid gap-2 @min-[24rem]:grid-cols-3 @min-[36rem]:grid-cols-1">
            {DOCUMENT_TYPES.map((d) => (
              <li key={d} className="flex items-center gap-2 rounded-[4px] border border-line bg-surface px-2.5 py-2 text-sm font-semibold">
                <span className="text-accent">
                  <Icon name={DOC_ICON[d]} />
                </span>
                {L.doc(d)}
              </li>
            ))}
          </ul>
        </div>

        <Connector />

        <div className="rounded-md border-2 border-teal-edge bg-teal-soft p-4 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal text-on-accent" aria-hidden="true">
            <Icon name="shieldCheck" className="h-6 w-6" />
          </span>
          <p className="mt-2 font-bold text-ink">{t("home.flow.profile")}</p>
          <p className="mt-1 text-sm text-muted">{t("home.flow.profileBody")}</p>
        </div>

        <Connector />

        <div className={column}>
          <p className={heading}>{t("home.flow.schemes")}</p>
          <ul className="grid gap-2 @min-[24rem]:grid-cols-3 @min-[36rem]:grid-cols-1">
            {list.length
              ? list.map((s) => (
                  <li key={s.id} className="rounded-[4px] border border-line border-l-4 border-l-teal-edge bg-surface px-2.5 py-2">
                    <span className="block text-sm font-semibold">{L.schemeName(s.id, s.name)}</span>
                    <span className="flex items-center gap-1 text-xs text-teal">
                      <Icon name="check" className="h-3 w-3" />
                      {t("home.flow.reuse")}
                    </span>
                  </li>
                ))
              : [0, 1, 2].map((i) => <li key={i} className="h-[3.4rem] animate-pulse rounded-[4px] border border-line bg-band" aria-hidden="true" />)}
          </ul>
        </div>
      </div>
    </figure>
  );
}

function Connector() {
  return (
    <span aria-hidden="true" className="flex items-center justify-center text-edge">
      <Icon name="arrow" className="hidden h-6 w-6 @min-[36rem]:block" />
      <Icon name="chevronDown" className="h-6 w-6 @min-[36rem]:hidden" />
    </span>
  );
}

export function Landing() {
  const { t, date } = useLabels();
  usePageTitle(t("nav.home"));

  return (
    <>
      {/* Hero */}
      <div className="border-b border-line bg-canvas">
        <div className="wrap grid items-center gap-8 py-8 sm:py-12 xl:grid-cols-[1fr_1.2fr] xl:gap-12">
          <div className="min-w-0">
            <p className="eyebrow">{t("home.eyebrow")}</p>
            <h1 className="mt-2 text-[1.85rem] leading-tight font-bold tracking-[-0.01em] text-heading sm:text-[2.4rem]">{t("home.title")}</h1>
            <p className="mt-4 border-l-4 border-saffron pl-4 text-xl leading-snug font-semibold text-ink sm:text-[1.4rem]">{t("home.heroStatement")}</p>
            <p className="mt-4 max-w-2xl text-lg text-muted">{t("home.lead")}</p>
            <TranslationNote />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/citizen/apply" className="btn btn-primary px-5">
                {t("home.ctaApply")}
                <Icon name="arrow" />
              </Link>
              <Link to="/citizen/upload" className="btn btn-secondary px-5">
                <Icon name="upload" />
                {t("home.ctaUpload")}
              </Link>
            </div>
            <p className="mt-4 text-sm">
              <Link to="/how-it-works" className="link-action">
                {t("home.ctaHow")}
                <Icon name="chevron" className="h-3.5 w-3.5" />
              </Link>
            </p>
          </div>
          <ReuseDiagram />
        </div>
      </div>

      <div className="wrap space-y-14 py-10 sm:py-12">
        {/* Citizen services */}
        <section aria-labelledby="can-do">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow">{t("home.servicesEyebrow")}</p>
              <h2 id="can-do" className="section-title mt-1">
                {t("home.canDo")}
              </h2>
            </div>
          </div>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {SERVICES.map((s, i) => (
              <li key={s.to} className="card group relative flex flex-col p-5 transition-shadow hover:shadow-[var(--shadow-raised)]">
                <div className="flex items-start justify-between gap-3">
                  <IconTile name={s.icon} tone={i === 0 ? "navy" : "accent"} />
                  <span className="text-sm font-bold text-muted tabular-nums" aria-hidden="true">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink">{t(`home.service.${s.key}.title`)}</h3>
                <p className="mt-1 flex-1 text-muted">{t(`home.service.${s.key}.body`)}</p>
                <Link to={s.to} className="link-action mt-4 text-accent after:absolute after:inset-0 after:content-['']">
                  {t(`home.service.${s.key}.action`)}
                  <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-line bg-canvas px-4 py-3">
            <span className="text-muted">{t("home.notSure")}</span>
            <Link to="/how-it-works" className="font-semibold">
              {t("home.canDo.how")}
            </Link>
          </p>
        </section>

        {/* How it works + notices */}
        <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
          <section aria-labelledby="how">
            <p className="eyebrow">{t("home.howEyebrow")}</p>
            <h2 id="how" className="section-title mt-1">
              {t("home.how")}
            </h2>
            <ol className="mt-5 space-y-4">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-on-navy" aria-hidden="true">
                    {n}
                  </span>
                  <div className={cx("min-w-0 flex-1 pb-4", n < 3 && "border-b border-line")}>
                    <h3 className="text-lg font-bold">
                      <span className="sr-only">{t("home.howStep", { n })} </span>
                      {t(`home.step.${n}.title`)}
                    </h3>
                    <p className="mt-1 text-muted">{t(`home.step.${n}.body`)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-1">
              <Link to="/how-it-works" className="link-action">
                {t("home.howLink")}
                <Icon name="chevron" className="h-3.5 w-3.5" />
              </Link>
            </p>
          </section>

          <section className="panel self-start" aria-labelledby="notices">
            <div className="panel-head flex items-center gap-2.5">
              <span className="text-accent">
                <Icon name="megaphone" className="h-5 w-5" />
              </span>
              <h2 id="notices" className="text-lg font-bold text-heading">
                {t("home.notices")}
              </h2>
            </div>
            <ul className="divide-y divide-line">
              {NOTICES.map((n) => (
                <li key={n.key} className="px-4 py-3.5 sm:px-6">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="tag border-line bg-band text-xs text-ink">
                      <Icon name={n.icon} className="h-3.5 w-3.5" />
                      {t(n.tag)}
                    </span>
                    <time dateTime={n.date} className="text-muted">
                      {date(n.date)}
                    </time>
                  </p>
                  <p className="mt-1.5 text-ink">{t(n.key)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Officers and help, kept apart from the citizen services */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="card flex flex-col p-5 sm:p-6" aria-labelledby="for-officers">
            <div className="flex items-center gap-3">
              <IconTile name="briefcase" tone="navy" size="sm" />
              <h2 id="for-officers" className="text-lg font-bold text-heading">
                {t("home.officers.title")}
              </h2>
            </div>
            <p className="mt-3 flex-1 text-muted">{t("home.service.officer.body")}</p>
            <p className="mt-4">
              <Link to="/console" className="btn btn-quiet">
                <Icon name="lock" />
                {t("home.quick.officer")}
              </Link>
            </p>
          </section>
          <section className="card p-5 sm:p-6" aria-labelledby="help-support">
            <div className="flex items-center gap-3">
              <IconTile name="help" tone="teal" size="sm" />
              <h2 id="help-support" className="text-lg font-bold text-heading">
                {t("home.helpTitle")}
              </h2>
            </div>
            <div className="mt-3 space-y-2">
              <p>
                <T k="home.help.1" links={{ help: "/help" }} />
              </p>
              <p>
                <T k="home.help.2" links={{ a11y: "/accessibility" }} />
              </p>
              <p className="text-sm text-muted">
                <T k="home.help.3" links={{ contact: "/contact" }} />
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
