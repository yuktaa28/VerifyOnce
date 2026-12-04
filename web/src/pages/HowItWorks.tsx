import { Fragment, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { usePageTitle } from "../components/Layout";
import { useSystem } from "../components/status";
import { PageHeader, Panel } from "../components/ui";
import { T, useI18n } from "../i18n";

const STAGES = [1, 2, 3, 4, 5];
/** The limitations, also listed on the privacy page. */
export const LIMITATION_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `limit.${n}`);

function Arrow({ vertical }: { vertical?: boolean }) {
  return (
    <span aria-hidden="true" className={vertical ? "block text-center text-2xl leading-none text-muted" : "text-2xl text-muted"}>
      {vertical ? "↓" : "→"}
    </span>
  );
}

export function HowItWorks() {
  const { t } = useI18n();
  const { status } = useSystem();
  const { hash } = useLocation();
  usePageTitle(t("how.title"));

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <PageHeader crumbs={[{ label: t("how.title") }]} title={t("how.title")} icon="info">
        {t("how.lead")}
      </PageHeader>
      <div className="wrap space-y-6 py-6 sm:py-8">
        <Panel title={t("how.architecture")} id="architecture" icon="list">
          <p className="text-muted">{t("how.oneProcess")}</p>
          <figure className="mt-4" aria-labelledby="diagram-caption">
            <ol className="grid gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
              {STAGES.map((n, i) => (
                <Fragment key={n}>
                  <li className="card flex flex-col p-3.5">
                    <span className="eyebrow self-start rounded-[3px] bg-teal-soft px-1.5 py-0.5">
                      {t(`how.stage.${n}.tag`)}
                    </span>
                    <span className="mt-2 font-bold text-heading">
                      {n}. {t(`how.stage.${n}.title`)}
                    </span>
                    <span className="mt-1 text-muted">{t(`how.stage.${n}.body`)}</span>
                  </li>
                  {i < STAGES.length - 1 ? (
                    <li aria-hidden="true" className="flex items-center justify-center">
                      <span className="hidden lg:inline">
                        <Arrow />
                      </span>
                      <span className="lg:hidden">
                        <Arrow vertical />
                      </span>
                    </li>
                  ) : null}
                </Fragment>
              ))}
            </ol>
            <div className="my-2">
              <Arrow vertical />
            </div>
            <div className="rounded-md border-2 border-navy bg-navy-soft p-4 text-center">
              <p className="font-bold">{t("how.rules.title")}</p>
              <p>{t("how.rules.body")}</p>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="rounded-md border border-l-[5px] border-ok-edge bg-ok-bg p-4">
                <p className="font-bold">{t("how.auto.title")}</p>
                <p>{t("how.auto.body")}</p>
              </div>
              <div className="rounded-md border border-l-[5px] border-warn-edge bg-warn-bg p-4">
                <p className="font-bold">{t("how.review.title")}</p>
                <p>{t("how.review.body")}</p>
              </div>
            </div>
            <div className="mt-3 rounded-md border border-dashed border-edge p-3 text-center">
              <T k="how.append" />
            </div>
            <figcaption id="diagram-caption" className="sr-only">
              {t("how.caption")}
            </figcaption>
          </figure>
        </Panel>

        <Panel title={t("how.sources")} id="sources" icon="doc">
          <div className="table-wrap">
            <table className="data-table">
              <caption className="sr-only">{t("how.sourcesCaption")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("how.col.label")}</th>
                  <th scope="col">{t("how.col.meaning")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span lang="en" className="inline-block rounded-[3px] border border-accent bg-accent px-2 py-0.5 font-mono text-xs text-on-accent">
                      live · model
                    </span>
                  </th>
                  <td>{t("how.source.live")}</td>
                </tr>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span lang="en" className="inline-block rounded-[3px] border border-accent bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent-strong">
                      cache · model
                    </span>
                  </th>
                  <td>{t("how.source.cache")}</td>
                </tr>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span lang="en" className="inline-block rounded-[3px] border border-dashed border-edge bg-surface px-2 py-0.5 font-mono text-xs text-muted">
                      seed fixture · no model
                    </span>
                  </th>
                  <td>{t("how.source.seed")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <section id="limitations" aria-labelledby="limitations-heading" className="panel scroll-mt-16">
          <div className="panel-head">
            <h2 id="limitations-heading" className="text-lg font-bold text-heading sm:text-xl">
              {t("how.limitations")}
            </h2>
          </div>
          <ul className="panel-body space-y-3">
            {LIMITATION_KEYS.map((k) => (
              <li key={k} className="border-l-4 border-saffron pl-3">
                <strong>{t(`${k}.title`)}</strong> {t(`${k}.body`)}
              </li>
            ))}
          </ul>
          {status ? (
            <p className="px-4 pb-5 text-sm text-muted sm:px-6">
              {t("how.now", { provider: status.provider, model: status.model, mode: status.extraction_mode, cutoff: status.confidence_cutoff.toFixed(2) })}
            </p>
          ) : null}
        </section>
      </div>
    </>
  );
}
