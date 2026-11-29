import { EnglishOnly, Msg, useI18n } from "../i18n";
import { useLabels } from "../labels";
import type { AuditEvent, Decision, Fact, ImageQuality, PossibleScheme, RuleOutcome } from "../types";
import { useApplicants } from "./applicants";
import { Alert, FactStatusBadge, Icon, SourceBadge, VerdictBadge, cx } from "./ui";

/** Several backend sentences, each translated on its own, joined with "; ". */
function Msgs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((m, i) => (
        <span key={i}>
          {i > 0 ? "; " : null}
          <Msg text={m} />
        </span>
      ))}
    </>
  );
}

/** Per-fact results: value, confidence, status, where it came from, and why it is flagged. */
export function FactsTable({ facts, showDocument = false, caption }: { facts: Fact[]; showDocument?: boolean; caption: string }) {
  const L = useLabels();
  const { t } = L;
  if (!facts.length) return <p className="text-muted">{t("facts.none")}</p>;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {showDocument ? <th scope="col">{t("facts.col.document")}</th> : null}
            <th scope="col">{t("facts.col.field")}</th>
            <th scope="col">{t("facts.col.value")}</th>
            <th scope="col">{t("facts.col.confidence")}</th>
            <th scope="col">{t("facts.col.status")}</th>
            <th scope="col">{t("facts.col.source")}</th>
            <th scope="col">{t("facts.col.why")}</th>
          </tr>
        </thead>
        <tbody>
          {facts.map((f) => (
            <tr key={f.fact_id}>
              {showDocument ? <td className="whitespace-nowrap">{L.doc(f.document_type)}</td> : null}
              <th scope="row" className="whitespace-nowrap">
                {L.field(f.field)}
              </th>
              <td className="whitespace-nowrap">{L.value(f.field, f.value)}</td>
              <td className="tabular-nums">{f.confidence.toFixed(2)}</td>
              <td>
                <FactStatusBadge status={f.verification_status} reviewedBy={f.reviewed_by} />
              </td>
              <td>
                <SourceBadge fact={f} />
              </td>
              <td className="min-w-[12rem] text-muted">{f.flag_reasons.length ? <Msgs items={f.flag_reasons} /> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Outcome({ outcome }: { outcome: string }) {
  const { t } = useI18n();
  if (outcome === "pass")
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-ok">
        <Icon name="check" /> {t("rules.pass")}
      </span>
    );
  if (outcome === "fail")
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-bad">
        <Icon name="cross" /> {t("rules.fail")}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-warn">
      <Icon name="alert" /> {t("rules.unresolved")}
    </span>
  );
}

/** Each rule, the value found, the document it came from, and the result. */
export function RuleTable({ outcomes }: { outcomes: RuleOutcome[] }) {
  const L = useLabels();
  const { t } = L;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="sr-only">{t("rules.caption")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("rules.col.rule")}</th>
            <th scope="col">{t("rules.col.value")}</th>
            <th scope="col">{t("rules.col.source")}</th>
            <th scope="col">{t("rules.col.result")}</th>
          </tr>
        </thead>
        <tbody>
          {outcomes.map((o) => (
            <tr key={o.rule_id}>
              <td className="min-w-[12rem]">
                {o.requirement ? <Msg text={o.requirement} /> : `${o.field} ${o.operator} ${String(o.expected)}`}
                <span lang="en" className="mt-0.5 block font-mono text-xs text-muted">
                  {o.rule_id}
                </span>
              </td>
              <td className="whitespace-nowrap">{L.value(o.field, o.actual)}</td>
              <td>{o.source_documents.map((d) => L.doc(d)).join(", ") || "—"}</td>
              <td className="whitespace-nowrap">
                <Outcome outcome={o.outcome} />
                {o.evidence_issues.length ? <span className="block text-xs text-muted">{o.evidence_issues.map(L.issue).join(", ")}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ExplanationBox({ decision, officer = false }: { decision: Decision; officer?: boolean }) {
  const { t, lang } = useI18n();
  const text = officer ? decision.officer_brief : decision.explanation;
  if (!text) return null;
  const label =
    decision.explanation_source === "generated"
      ? t("explain.generated", { model: decision.explanation_model || t("explain.theModel") })
      : t("explain.template");
  return (
    <div className="border border-line bg-band p-4">
      <p className="font-bold">{t(officer ? "explain.officer" : "explain.plain")}</p>
      {lang !== "en" ? <p className="text-sm text-muted">{t("i18n.englishOnly")}</p> : null}
      <p className="mt-1" lang="en">
        {text}
      </p>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  );
}

/** Verdict, reason and the rule table for one decision. */
export function DecisionCard({ decision, officer = false, headingLevel = 3 }: { decision: Decision; officer?: boolean; headingLevel?: 3 | 4 }) {
  const L = useLabels();
  const { t } = L;
  const { person } = useApplicants();
  const tone = decision.verdict === "approve" ? "success" : decision.verdict === "reject" ? "error" : "warning";
  const H = headingLevel === 3 ? "h3" : "h4";
  return (
    <div className="space-y-4">
      <Alert tone={tone} role="status">
        <div className="flex flex-wrap items-center gap-2">
          <VerdictBadge verdict={decision.verdict} />
          <span className="font-bold">{L.schemeName(decision.scheme_id, decision.scheme_name)}</span>
          <span className="text-sm text-muted">{t("decision.ruleset", { version: decision.ruleset_version })}</span>
        </div>
        <p className="mt-2">
          <Msg text={decision.reason} />
        </p>
      </Alert>
      {decision.review_reasons.length ? (
        <div>
          <H className="font-bold">{t("decision.whyOfficer")}</H>
          <ul className="mt-1 list-disc space-y-1 pl-6">
            {decision.review_reasons.map((r, i) => (
              <li key={i}>
                <Msg text={r.message} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <ExplanationBox decision={decision} officer={officer} />
      <div>
        <H className="mb-2 font-bold">{t("decision.rulesChecked")}</H>
        <RuleTable outcomes={decision.rule_outcomes} />
      </div>
      <p className="text-sm text-muted">
        {t("decision.decidedBy", { actor: L.actor(decision.decided_by, person), time: L.time(decision.created_at), id: decision.decision_id })}
        {decision.supersedes_decision_id ? t("decision.supersedes", { id: decision.supersedes_decision_id }) : ""}
      </p>
    </div>
  );
}

export function PossibleSchemes({ schemes, onApply, busy }: { schemes: PossibleScheme[]; onApply: (schemeId: string) => void; busy: string | null }) {
  const L = useLabels();
  const { t } = L;
  const likely = schemes.filter((s) => s.predicted_verdict === "approve");
  if (!likely.length) return null;
  return (
    <section className="border border-l-[6px] border-ok-edge bg-ok-bg p-4" aria-labelledby="may-qualify">
      <h3 id="may-qualify" className="flex items-center gap-2 text-lg font-bold">
        <span className="text-ok">
          <Icon name="check" className="h-5 w-5" />
        </span>
        {t("possible.title")}
      </h3>
      <p className="text-ink">{t("possible.lead")}</p>
      <ul className="mt-3 space-y-3">
        {likely.map((s) => {
          const name = L.schemeName(s.scheme_id, s.scheme_name);
          return (
            <li key={s.scheme_id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-ink">
                <strong>{name}</strong>: <Msg text={s.reason} />
              </span>
              <button type="button" className="btn btn-primary shrink-0" disabled={busy !== null} onClick={() => onApply(s.scheme_id)}>
                {busy === s.scheme_id ? t("possible.applying") : t("possible.apply", { scheme: name })}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Officer console only (English). */
export function ImageQualityTable({ documents }: { documents: { document_id: number; document_type: string; filename: string | null; image_quality: ImageQuality | null }[] }) {
  const L = useLabels();
  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <caption className="sr-only">Image quality measured on each document</caption>
          <thead>
            <tr>
              <th scope="col">Document</th>
              <th scope="col">Sharpness (min)</th>
              <th scope="col">Contrast (min)</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d) => {
              const q = d.image_quality;
              const measured = q && q.sharpness !== undefined && q.contrast !== undefined;
              return (
                <tr key={d.document_id}>
                  <td className="whitespace-nowrap">
                    <span className="font-semibold">{L.doc(d.document_type)}</span>
                    {d.filename ? <span className="block text-sm text-muted">{d.filename}</span> : null}
                  </td>
                  <td className="tabular-nums whitespace-nowrap">
                    {measured ? <Measure value={q.sharpness!} min={q.min_sharpness!} label="sharpness" /> : "—"}
                  </td>
                  <td className="tabular-nums whitespace-nowrap">
                    {measured ? <Measure value={q.contrast!} min={q.min_contrast!} label="contrast" /> : "—"}
                  </td>
                  <td className="whitespace-nowrap">
                    {!q ? (
                      "Not measured"
                    ) : q.ok ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-ok">
                        <Icon name="check" /> Acceptable
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-bad">
                        <Icon name="cross" /> Blurry or low-contrast
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted">Measured directly from the image, with no AI. A low-quality scan flags every field read from it.</p>
    </>
  );
}

function Measure({ value, min, label }: { value: number; min: number; label: string }) {
  const ok = value >= min;
  return (
    <span>
      <span className={ok ? "text-ink" : "font-bold text-bad"}>{value.toFixed(1)}</span>
      <span className="text-sm text-muted"> ({min})</span>
      <span className="sr-only">{ok ? `, ${label} passes` : `, ${label} below the minimum`}</span>
    </span>
  );
}

export function QualityLine({ quality }: { quality: ImageQuality | null }) {
  const L = useLabels();
  const low = quality && !quality.ok;
  return <p className={cx("text-sm", low ? "font-semibold text-warn" : "text-muted")}>{L.quality(quality)}</p>;
}

/** Audit history: every step with actor and time. Always in English (it is the official record). */
export function AuditTimeline({ events }: { events: AuditEvent[] }) {
  return (
    <EnglishOnly>
      <AuditTimelineEnglish events={events} />
    </EnglishOnly>
  );
}

function AuditTimelineEnglish({ events }: { events: AuditEvent[] }) {
  const L = useLabels();
  const { person } = useApplicants();
  if (!events.length) return <p className="text-muted">No events yet.</p>;
  return (
    <ol className="relative ml-2 space-y-5 border-l-2 border-edge pl-6">
      {events.map((e, i) => (
        <li key={e.audit_event_id} className="relative">
          <span
            className={cx(
              "absolute top-0.5 -left-[2.4rem] flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface text-xs font-bold",
              e.actor.startsWith("officer:") ? "bg-accent text-on-accent" : "bg-edge text-surface",
            )}
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <p className="font-semibold text-ink">{e.summary}</p>
          {e.reason ? <p className="mt-0.5 text-ink">Reason: “{e.reason}”</p> : null}
          <p className="text-sm text-muted">
            {L.actor(e.actor, person)} · <time dateTime={e.at}>{L.time(e.at)}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
