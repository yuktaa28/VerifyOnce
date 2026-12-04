import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../components/Layout";
import { useSystem } from "../components/status";
import { Icon, PageHeader, type IconName } from "../components/ui";
import { T, useI18n } from "../i18n";
import { LIMITATION_KEYS } from "./HowItWorks";

const RELATED: { title: string; links: { to: string; key: string }[] }[] = [
  {
    title: "footer.services",
    links: [
      { to: "/citizen/apply", key: "footer.link.apply" },
      { to: "/citizen/upload", key: "footer.link.upload" },
      { to: "/citizen/track", key: "footer.link.track" },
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
];

function InfoPage({ titleKey, leadKey, icon = "info", children }: { titleKey: string; leadKey?: string; icon?: IconName; children: ReactNode }) {
  const { t } = useI18n();
  const title = t(titleKey);
  usePageTitle(title);
  return (
    <>
      <PageHeader crumbs={[{ label: title }]} title={title} icon={icon}>
        {leadKey ? t(leadKey) : null}
      </PageHeader>
      <div className="wrap grid gap-10 py-8 sm:py-10 lg:grid-cols-[1fr_17rem]">
        <div className="prose-page min-w-0">{children}</div>
        <aside className="space-y-4 self-start lg:sticky lg:top-14" aria-label={t("ui.related")}>
          {RELATED.map((group) => (
            <div key={group.title} className="rounded-md border border-line bg-canvas p-4">
              <p className="text-sm font-bold tracking-wide text-muted uppercase">{t(group.title)}</p>
              <ul className="mt-2 space-y-1.5">
                {group.links.map((l) => (
                  <li key={l.to} className="flex items-start gap-1.5">
                    <Icon name="chevron" className="mt-1 h-3.5 w-3.5 text-accent" />
                    <Link to={l.to}>{t(l.key)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}

/** A list of translated sentences, each of which may contain links. */
function Items({ keys, links, ordered = false }: { keys: string[]; links?: Record<string, string>; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List>
      {keys.map((k) => (
        <li key={k}>
          <T k={k} links={links} />
        </li>
      ))}
    </List>
  );
}

const PAGES = {
  citizen: "/citizen",
  upload: "/citizen/upload",
  apply: "/citizen/apply",
  track: "/citizen/track",
  console: "/console",
  contact: "/contact",
  a11y: "/accessibility",
  help: "/help",
  how: "/how-it-works",
};

export function Help() {
  const { t } = useI18n();
  const { status } = useSystem();
  return (
    <InfoPage icon="help" titleKey="help.title" leadKey="help.lead">
      <h2>{t("help.start")}</h2>
      <Items ordered keys={["help.start.1", "help.start.2", "help.start.3", "help.start.4"]} links={PAGES} />

      <h2>{t("help.files")}</h2>
      <p>{t("help.files.body")}</p>
      {status?.public_demo ? <p>{t("help.files.public")}</p> : null}

      <h2>{t("help.labels")}</h2>
      <Items keys={["help.labels.live", "help.labels.cache", "help.labels.seed"]} />

      <h2>{t("help.officer")}</h2>
      <p>
        <T k="help.officer.body" links={PAGES} />
      </p>

      <h2>{t("help.statuses")}</h2>
      <Items keys={["help.status.auto", "help.status.awaiting", "help.status.officer"]} />

      <h2>{t("help.forOfficers")}</h2>
      <p>
        <T k="help.forOfficers.body" links={PAGES} />
      </p>

      <h2>{t("help.language")}</h2>
      <p>{t("help.language.body")}</p>

      <h2>{t("help.more")}</h2>
      <p>
        <T k="help.more.body" links={PAGES} />
      </p>
    </InfoPage>
  );
}

export function Accessibility() {
  const { t } = useI18n();
  return (
    <InfoPage icon="eye" titleKey="a11y.title" leadKey="a11y.lead">
      <h2>{t("a11y.aim")}</h2>
      <p>{t("a11y.aim.body")}</p>
      <h2>{t("a11y.can")}</h2>
      <Items keys={[1, 2, 3, 4, 5, 6].map((n) => `a11y.can.${n}`)} />
      <h2>{t("a11y.built")}</h2>
      <Items keys={[1, 2, 3, 4, 5].map((n) => `a11y.built.${n}`)} />
      <h2>{t("a11y.limits")}</h2>
      <Items keys={["a11y.limits.1", "a11y.limits.2"]} />
      <h2>{t("a11y.feedback")}</h2>
      <p>
        <T k="a11y.feedback.body" links={PAGES} />
      </p>
    </InfoPage>
  );
}

export function Privacy() {
  const { t } = useI18n();
  return (
    <InfoPage icon="lock" titleKey="privacy.title" leadKey="privacy.lead">
      <h2>{t("privacy.synthetic")}</h2>
      <p>
        <T k="privacy.synthetic.body" />
      </p>
      <h2>{t("privacy.stored")}</h2>
      <Items keys={["privacy.stored.1", "privacy.stored.2", "privacy.stored.3"]} />
      <p>{t("privacy.reset")}</p>
      <h2>{t("privacy.reading")}</h2>
      <p>{t("privacy.reading.body")}</p>
      <h2>{t("privacy.responsible")}</h2>
      <ul>
        {LIMITATION_KEYS.map((k) => (
          <li key={k}>
            <strong>{t(`${k}.title`)}</strong> {t(`${k}.body`)}
          </li>
        ))}
      </ul>
    </InfoPage>
  );
}

export function Terms() {
  const { t } = useI18n();
  return (
    <InfoPage icon="doc" titleKey="terms.title" leadKey="terms.lead">
      <h2>{t("terms.demo")}</h2>
      <p>{t("terms.demo.body")}</p>
      <h2>{t("terms.use")}</h2>
      <Items keys={["terms.use.1", "terms.use.2", "terms.use.3"]} />
      <h2>{t("terms.warranty")}</h2>
      <p>{t("terms.warranty.body")}</p>
      <h2>{t("terms.translation")}</h2>
      <p>{t("terms.translation.body")}</p>
    </InfoPage>
  );
}

export function Contact() {
  const { t } = useI18n();
  return (
    <InfoPage icon="person" titleKey="contact.title" leadKey="contact.lead">
      <p>
        <T k="contact.body" />
      </p>
      <h2>{t("contact.helpdesk")}</h2>
      <ul>
        <li>{t("contact.email")}</li>
        <li>{t("contact.hours")}</li>
      </ul>
      <h2>{t("contact.before")}</h2>
      <p>
        <T k="contact.before.body" links={PAGES} />
      </p>
    </InfoPage>
  );
}

const SITEMAP: { title: string; links: { to: string; key: string }[] }[] = [
  {
    title: "sitemap.main",
    links: [
      { to: "/", key: "sitemap.home" },
      { to: "/how-it-works", key: "how.title" },
      { to: "/help", key: "help.title" },
    ],
  },
  {
    title: "sitemap.citizen",
    links: [
      { to: "/citizen", key: "sitemap.overview" },
      { to: "/citizen/upload", key: "upload.title" },
      { to: "/citizen/apply", key: "apply.title" },
      { to: "/citizen/track", key: "track.title" },
    ],
  },
  { title: "sitemap.officers", links: [{ to: "/console", key: "nav.officer" }] },
  {
    title: "sitemap.policies",
    links: [
      { to: "/accessibility", key: "a11y.title" },
      { to: "/privacy", key: "privacy.title" },
      { to: "/terms", key: "terms.title" },
      { to: "/contact", key: "contact.title" },
    ],
  },
];

export function Sitemap() {
  const { t } = useI18n();
  return (
    <InfoPage icon="list" titleKey="sitemap.title" leadKey="sitemap.lead">
      {SITEMAP.map((group) => (
        <section key={group.title} aria-label={t(group.title)}>
          <h2>{t(group.title)}</h2>
          <ul>
            {group.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{t(l.key)}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </InfoPage>
  );
}
