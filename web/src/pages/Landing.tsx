import { Link } from "react-router-dom";
import { usePageTitle } from "../components/Layout";
import { Icon, type IconName } from "../components/ui";
import { T, TranslationNote } from "../i18n";
import { useLabels } from "../labels";

const SERVICES: { to: string; key: string; icon: IconName }[] = [
  { to: "/citizen/apply", key: "apply", icon: "check" },
  { to: "/citizen/upload", key: "upload", icon: "upload" },
  { to: "/citizen/track", key: "track", icon: "clock" },
  { to: "/console", key: "officer", icon: "person" },
];

const NOTICES = [
  { date: "2026-11-28", key: "home.notice.1", tag: "home.noticeTag.notice" },
  { date: "2026-11-27", key: "home.notice.2", tag: "home.noticeTag.scheme" },
  { date: "2026-11-26", key: "home.notice.3", tag: "home.noticeTag.scheme" },
  { date: "2026-11-25", key: "home.notice.4", tag: "home.noticeTag.maintenance" },
];

const QUICK_LINKS = [
  { to: "/citizen/apply", key: "home.quick.apply" },
  { to: "/citizen/upload", key: "home.quick.upload" },
  { to: "/citizen/track", key: "home.quick.track" },
  { to: "/console", key: "home.quick.officer" },
  { to: "/how-it-works", key: "home.quick.how" },
  { to: "/accessibility", key: "home.quick.accessibility" },
];

const CAN_DO = [
  { to: "/citizen/apply", key: "home.canDo.apply" },
  { to: "/citizen/upload", key: "home.canDo.upload" },
  { to: "/citizen/track", key: "home.canDo.track" },
  { to: "/how-it-works", key: "home.canDo.how" },
];

export function Landing() {
  const { t, date } = useLabels();
  usePageTitle(t("nav.home"));

  return (
    <>
      <div className="border-b border-line bg-band">
        <div className="wrap grid gap-6 py-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h1 className="text-3xl font-bold sm:text-[2.1rem]">{t("home.title")}</h1>
            <p className="mt-3 max-w-2xl text-lg text-ink">{t("home.lead")}</p>
            <TranslationNote />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/citizen/apply" className="btn btn-primary">
                {t("home.ctaApply")}
              </Link>
              <Link to="/help" className="btn btn-secondary">
                {t("home.ctaHelp")}
              </Link>
            </div>
            <section aria-labelledby="can-do" className="mt-6 max-w-2xl border-t border-line pt-4">
              <h2 id="can-do" className="text-lg font-bold">
                {t("home.canDo")}
              </h2>
              <ul className="mt-2 space-y-1.5">
                {CAN_DO.map((item) => (
                  <li key={item.to} className="flex gap-2">
                    <span className="mt-1.5 text-accent">
                      <Icon name="chevron" className="h-3.5 w-3.5" />
                    </span>
                    <Link to={item.to}>{t(item.key)}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="panel self-start" aria-labelledby="notices">
            <div className="panel-head">
              <h2 id="notices" className="text-lg font-bold">
                {t("home.notices")}
              </h2>
            </div>
            <ul className="divide-y divide-line">
              {NOTICES.map((n) => (
                <li key={n.key} className="px-4 py-3 sm:px-5">
                  <p className="text-sm text-muted">
                    <time dateTime={n.date}>{date(n.date)}</time> · <span className="font-semibold">{t(n.tag)}</span>
                  </p>
                  <p className="text-ink">{t(n.key)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="wrap space-y-10 py-8">
        <section aria-labelledby="services">
          <h2 id="services" className="border-b border-line pb-2 text-2xl font-bold">
            {t("home.services")}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <li key={s.to} className="flex flex-col border border-line border-t-4 border-t-accent bg-surface p-4">
                <span className="text-accent">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-2 text-lg font-bold">
                  <Link to={s.to}>{t(`home.service.${s.key}.title`)}</Link>
                </h3>
                <p className="mt-1 text-ink">{t(`home.service.${s.key}.body`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how" className="border border-line bg-band p-5 sm:p-6">
          <h2 id="how" className="text-2xl font-bold">
            {t("home.how")}
          </h2>
          <ol className="mt-4 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-navy text-lg font-bold text-on-navy" aria-hidden="true">
                  {n}
                </span>
                <div>
                  <h3 className="text-lg font-bold">
                    <span className="sr-only">{t("home.howStep", { n })} </span>
                    {t(`home.step.${n}.title`)}
                  </h3>
                  <p className="mt-1 text-ink">{t(`home.step.${n}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5">
            <Link to="/how-it-works">{t("home.howLink")}</Link>
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="panel" aria-labelledby="quick-links">
            <div className="panel-head">
              <h2 id="quick-links" className="text-lg font-bold">
                {t("home.quickLinks")}
              </h2>
            </div>
            <ul className="panel-body grid gap-2 sm:grid-cols-2">
              {QUICK_LINKS.map((q) => (
                <li key={q.to} className="flex items-center gap-1.5">
                  <span className="text-accent">
                    <Icon name="chevron" className="h-3.5 w-3.5" />
                  </span>
                  <Link to={q.to}>{t(q.key)}</Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel" aria-labelledby="help-support">
            <div className="panel-head">
              <h2 id="help-support" className="text-lg font-bold">
                {t("home.helpTitle")}
              </h2>
            </div>
            <div className="panel-body space-y-2">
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
