import { EnglishOnly, Msg, useI18n } from "../i18n";
import { useLabels } from "../labels";
import type { AuditEvent, Decision, Fact, ImageQuality, PossibleScheme, RuleOutcome } from "../types";
import { useApplicants } from "./applicants";
import { FactStatusBadge, Icon, SourceBadge, VerdictBadge, cx, type IconName } from "./ui";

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

/** Model confidence as a number with a small bar; the number carries the meaning. */
function Confidence({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <span className="inline-flex flex-col gap-1">
      <span className="tabular-nums">{value.toFixed(2)}</span>
      <span className="h-1 w-12 overflow-hidden rounded-full bg-band" aria-hidden="true">
        <span className={cx("block h-full rounded-full", value >= 0.85 ? "bg-ok-edge" : value >= 0.6 ? "bg-warn-edge" : "bg-bad-edge")} style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

/** Per-fact results: value, confidence, status, where it came from, and why it is flagged. */
export function FactsTable({ facts, showDocument = false, caption }: { facts: Fact[]; showDocument?: boolean; caption: string }) {
  const L = useLabels();
  const { t } = L;
  if (!facts.length) return <p className="text-muted">{t("facts.none")}</p>;
  return (
    <div className="table-wrap">
      <table className="data-table min-w-[44rem]">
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
          {facts.map((f) => {
            const empty = f.value === null || f.value === undefined || f.value === "";
            const attention = f.verification_status === "flagged" || f.verification_status === "rejected";
            return (
              <tr key={f.fact_id} className={cx(attention && "row-attention")}>
                {showDocument ? <td className="whitespace-nowrap">{L.doc(f.document_type)}</td> : null}
                <th scope="row" className="whitespace-nowrap">
                  {L.field(f.field)}
                </th>
                <td className={cx("whitespace-nowrap", empty ? "text-muted italic" : "font-semibold text-ink")}>{L.value(f.field, f.value)}</td>
                <td>
                  <Confidence value={f.confidence} />
                </td>
                <td>
                  <FactStatusBadge status={f.verification_status} reviewedBy={f.reviewed_by} />
                </td>
                <td>
                  <SourceBadge fact={f} />
                </td>
                <td className={cx("min-w-[14rem]", f.flag_reasons.length ? "text-ink" : "text-muted")}>{f.flag_reasons.length ? <Msgs items={f.flag_reasons} /> : "—"}</td>
              </tr>
            );
          })}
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
      <table className="data-table min-w-[36rem]">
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
            <tr key={o.rule_id} className={cx(o.outcome === "fail" && "bg-bad-bg/40", o.outcome !== "pass" && o.outcome !== "fail" && "row-attention")}>
              <td className="min-w-[14rem]">
                {o.requirement ? <Msg text={o.requirement} /> : `${o.field} ${o.operator} ${String(o.expected)}`}
                <span lang="en" className="mt-0.5 block font-mono text-xs text-muted">
                  {o.rule_id}
                </span>
              </td>
              <td className="font-semibold whitespace-nowrap">{L.value(o.field, o.actual)}</td>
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
    <div className="rounded-md border border-line bg-canvas p-4">
      <p className="flex items-center gap-2 font-bold">
        <Icon name="info" className="h-4 w-4 text-accent" />
        {t(officer ? "explain.officer" : "explain.plain")}
      </p>
      {lang !== "en" ? <p className="text-sm text-muted">{t("i18n.englishOnly")}</p> : null}
      <p className="mt-1" lang="en">
        {text}
      </p>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  );
}

const VERDICT_BANNER: Record<string, { cls: string; icon: IconName; iconCls: string }> = {
  approve: { cls: "border-ok-edge bg-ok-bg", icon: "check", iconCls: "bg-ok text-ok-bg" },
  reject: { cls: "border-bad-edge bg-bad-bg", icon: "cross", iconCls: "bg-bad text-bad-bg" },
  needs_human_review: { cls: "border-warn-edge bg-warn-bg", icon: "clock", iconCls: "bg-warn text-warn-bg" },
};

/** Verdict, reason and the rule table for one decision. */
export function DecisionCard({ decision, officer = false, headingLevel = 3 }: { decision: Decision; officer?: boolean; headingLevel?: 3 | 4 }) {
  const L = useLabels();
  const { t } = L;
  const { person } = useApplicants();
  const H = headingLevel === 3 ? "h3" : "h4";
  const banner = VERDICT_BANNER[decision.verdict] ?? VERDICT_BANNER.needs_human_review;
  return (
    <div className="space-y-5">
      <div className={cx("flex gap-4 rounded-md border border-l-[5px] p-4 sm:p-5", banner.cls)} role="status">
        <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", banner.iconCls)} aria-hidden="true">
          <Icon name={banner.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <VerdictBadge verdict={decision.verdict} />
            <span className="font-bold text-ink">{L.schemeName(decision.scheme_id, decision.scheme_name)}</span>
            <span className="text-sm text-muted">{t("decision.ruleset", { version: decision.ruleset_version })}</span>
          </div>
          <p className="mt-2 text-lg leading-snug text-ink">
            <Msg text={decision.reason} />
          </p>
        </div>
      </div>
      {decision.review_reasons.length ? (
        <div className="rounded-md border border-warn-edge bg-surface p-4">
          <H className="flex items-center gap-2 font-bold">
            <Icon name="alert" className="h-4 w-4 text-warn" />
            {t("decision.whyOfficer")}
          </H>
          <ul className="mt-2 list-disc space-y-1 pl-6">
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
      <p className="flex items-start gap-2 text-sm text-muted">
        <Icon name="person" className="mt-0.5 h-3.5 w-3.5" />
        <span>
          {t("decision.decidedBy", { actor: L.actor(decision.decided_by, person), time: L.time(decision.created_at), id: decision.decision_id })}
          {decision.supersedes_decision_id ? t("decision.supersedes", { id: decision.supersedes_decision_id }) : ""}
        </span>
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
    <section className="overflow-hidden rounded-md border-2 border-ok-edge" aria-labelledby="may-qualify">
      <div className="flex items-start gap-3 bg-ok-bg px-4 py-3.5 sm:px-5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ok text-ok-bg" aria-hidden="true">
          <Icon name="repeat" className="h-4.5 w-4.5" />
        </span>
        <div>
          <h3 id="may-qualify" className="text-lg font-bold text-ink">
            {t("possible.title")}
          </h3>
          <p className="text-ink">{t("possible.lead")}</p>
        </div>
      </div>
      <ul className="divide-y divide-line bg-surface">
        {likely.map((s) => {
          const name = L.schemeName(s.scheme_id, s.scheme_name);
          return (
            <li key={s.scheme_id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <p className="font-bold text-ink">{name}</p>
                <p className="text-muted">
                  <Msg text={s.reason} />
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                  <Icon name="shieldCheck" className="h-4 w-4" />
                  {t("possible.noUpload")}
                </p>
              </div>
              <button type="button" className="btn btn-primary shrink-0" disabled={busy !== null} onClick={() => onApply(s.scheme_id)}>
                {busy === s.scheme_id ? t("possible.applying") : t("possible.apply", { scheme: name })}
                <Icon name="arrow" />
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
        <table className="data-table min-w-[30rem]">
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
                <tr key={d.document_id} className={cx(q && !q.ok && "row-attention")}>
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
  return (
    <p className={cx("flex items-start gap-1.5 text-sm", low ? "font-semibold text-warn" : "text-muted")}>
      <Icon name={low ? "alert" : "image"} className="mt-0.5 h-3.5 w-3.5" />
      <span>{L.quality(quality)}</span>
    </p>
  );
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
    <ol className="relative ml-3 space-y-5 border-l-2 border-line pl-7">
      {events.map((e, i) => {
        const officer = e.actor.startsWith("officer:");
        return (
          <li key={e.audit_event_id} className="relative">
            <span
              className={cx(
                "absolute top-0 -left-[2.65rem] flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface text-xs font-bold",
                officer ? "bg-accent text-on-accent" : "bg-band text-ink ring-1 ring-line",
              )}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-ink">{e.summary}</p>
              {e.verdict ? <VerdictBadge verdict={e.verdict} /> : null}
              {e.is_original_decision ? <span className="tag border-line bg-band text-xs text-muted">Original decision</span> : null}
            </div>
            {e.reason ? <p className="mt-1 rounded-[4px] border-l-[3px] border-line bg-canvas px-3 py-1.5 text-ink">Reason: “{e.reason}”</p> : null}
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
              <Icon name={officer ? "briefcase" : "person"} className="h-3.5 w-3.5" />
              {L.actor(e.actor, person)} · <time dateTime={e.at}>{L.time(e.at)}</time>
              {e.decision_id ? <span className="tabular-nums"> · decision #{e.decision_id}</span> : null}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
