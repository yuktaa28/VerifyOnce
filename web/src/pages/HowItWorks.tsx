import { Fragment, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PORTAL } from "../components/Layout";
import { useSystem } from "../components/status";
import { PageHeader, Panel } from "../components/ui";

const PIPELINE = [
  { title: "Upload", body: "The citizen uploads a PNG or JPG (max 3 MB) once.", tag: "Citizen" },
  { title: "Image-quality gate", body: "Sharpness and contrast measured from pixels. No AI.", tag: "Measured" },
  { title: "Extraction", body: "The model reads fields into a fixed form. Known demo files replay a cached real run.", tag: "Model" },
  { title: "Verification", body: "Validators, the confidence cutoff and cross-document comparison.", tag: "Rules" },
  { title: "Verified facts", body: "Stored once with their source, then reused by every scheme.", tag: "Record" },
];

export const LIMITATIONS: [string, string][] = [
  ["Synthetic data only.", "Every person, document and scheme here is fictional. Never upload real personal data or real identity documents."],
  ["Human review for uncertain cases.", "Missing, unreadable, low-confidence, blurry or conflicting evidence always goes to an officer. The system never rejects on evidence it does not trust."],
  ["Deterministic rules decide eligibility.", "The model only reads fields from documents. Rules in YAML files decide every verdict, and the optional explanations never change one."],
  ["Officer sign-off ends every review case.", "A case sent to review closes only with an officer's approve, reject or override, recorded with a typed reason in an append-only audit trail."],
  ["Image-quality thresholds are tuned on synthetic images.", "Real phone photos and scans may need the thresholds retuned."],
  ["Model confidence is not trusted on its own.", "In testing, the model gave the same 0.8 to correct and incorrect readings of a blurry scan. Deterministic checks decide what is flagged."],
  ["A free-tier model's availability and limits can change.", "Models get overloaded (503), quotas run out (429), and models are retired. The app retries, then sends documents to review. Demo documents can be served from a cache of real runs."],
  ["Hidden instructions in documents.", "The prompt ignores them and the schema refuses extra fields. A model that obeyed an instruction while keeping to the schema would not be caught by the schema alone."],
  ["No authentication.", "Officer identity is a typed name. On the public demo, officer actions need a demo PIN. This is a demo, not a production system."],
];

function Arrow({ vertical }: { vertical?: boolean }) {
  return (
    <span aria-hidden="true" className={vertical ? "block text-center text-2xl leading-none text-muted" : "text-2xl text-muted"}>
      {vertical ? "↓" : "→"}
    </span>
  );
}

export function HowItWorks() {
  const { status } = useSystem();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = `How it works · ${PORTAL}`;
  }, []);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <PageHeader crumbs={[{ label: "How it works" }]} title="How it works">
        The model reads documents. Measurements, validators and versioned rules decide. Officers decide whatever is uncertain.
      </PageHeader>
      <div className="wrap space-y-6 py-6">
        <Panel title="Architecture" id="architecture">
          <p className="text-muted">One FastAPI process serves this portal and the API under /api, backed by SQLite.</p>
          <figure className="mt-4" aria-labelledby="diagram-caption">
            <ol className="grid gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
              {PIPELINE.map((stage, i) => (
                <Fragment key={stage.title}>
                  <li className="flex flex-col border border-edge bg-surface p-3">
                    <span className="self-start border border-line bg-band px-1.5 py-0.5 text-xs font-bold tracking-wide text-ink uppercase">{stage.tag}</span>
                    <span className="mt-2 font-bold">
                      {i + 1}. {stage.title}
                    </span>
                    <span className="mt-1 text-muted">{stage.body}</span>
                  </li>
                  {i < PIPELINE.length - 1 ? (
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
            <div className="border-2 border-navy bg-band p-4 text-center">
              <p className="font-bold">6. Deterministic rules</p>
              <p>Each scheme is a versioned YAML ruleset. Precedence: needs review, then reject, then approve.</p>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="border border-l-[6px] border-ok-edge bg-ok-bg p-4">
                <p className="font-bold">Clear evidence: decided automatically</p>
                <p>Approved or not eligible, with every rule, value and source document shown. “You may qualify for” suggests other schemes.</p>
              </div>
              <div className="border border-l-[6px] border-warn-edge bg-warn-bg p-4">
                <p className="font-bold">Uncertain evidence: officer review</p>
                <p>Conflicts, blurry scans or low confidence. The officer resolves evidence and approves, rejects or overrides, always with a typed reason.</p>
              </div>
            </div>
            <div className="mt-3 border border-dashed border-edge p-3 text-center">
              <strong>Append-only record:</strong> decisions are never edited, only superseded, and every step is an audit event with actor and time.
            </div>
            <figcaption id="diagram-caption" className="sr-only">
              Pipeline: upload, image-quality gate, extraction, verification, verified facts, deterministic rules, then either an
              automatic decision or officer review, all recorded in an append-only audit log.
            </figcaption>
          </figure>
        </Panel>

        <Panel title="Where each fact comes from" id="sources">
          <div className="table-wrap">
            <table className="data-table">
              <caption className="sr-only">Source labels shown next to every fact</caption>
              <thead>
                <tr>
                  <th scope="col">Label</th>
                  <th scope="col">What it means</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span className="inline-block rounded-[3px] border border-accent bg-accent px-2 py-0.5 font-mono text-xs text-on-accent">live · model</span>
                  </th>
                  <td>The model read this image at upload time.</td>
                </tr>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span className="inline-block rounded-[3px] border border-accent bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent-strong">cache · model</span>
                  </th>
                  <td>The model read this exact file in an earlier real run. The stored reply was replayed; no model ran now.</td>
                </tr>
                <tr>
                  <th scope="row" className="whitespace-nowrap">
                    <span className="inline-block rounded-[3px] border border-dashed border-edge bg-surface px-2 py-0.5 font-mono text-xs text-muted">seed fixture · no model</span>
                  </th>
                  <td>Values loaded from the seed fixtures. No model ran.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <section id="limitations" aria-labelledby="limitations-heading" className="panel scroll-mt-16">
          <div className="panel-head">
            <h2 id="limitations-heading" className="text-xl font-bold">
              Limitations and responsible use
            </h2>
          </div>
          <ul className="panel-body space-y-3">
            {LIMITATIONS.map(([title, body]) => (
              <li key={title} className="border-l-4 border-navy pl-3">
                <strong>{title}</strong> {body}
              </li>
            ))}
          </ul>
          {status ? (
            <p className="px-5 pb-4 text-sm text-muted">
              Right now: extraction by {status.provider} · {status.model}, mode {status.extraction_mode}, confidence cutoff {status.confidence_cutoff.toFixed(2)}.
            </p>
          ) : null}
        </section>
      </div>
    </>
  );
}
