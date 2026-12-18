import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { actorLabel, documentLabel, fieldLabel, formatTime, showValue, verdictLabel } from "../format";
import type { Audit, CaseDetail, Fact, Mismatch } from "../types";
import { useApplicants } from "../components/applicants";
import { PORTAL } from "../components/Layout";
import { OfficerIdentity, useOfficerName } from "../components/officer";
import { AuditTimeline, DecisionCard, FactsTable, ImageQualityTable } from "../components/tables";
import {
  Alert,
  AppStatusBadge,
  Badge,
  Icon,
  Loadable,
  PageHeader,
  Panel,
  Req,
  RequiredNote,
  SourceBadge,
  SummaryList,
  VerdictBadge,
  cx,
  errorText,
  useAsync,
} from "../components/ui";

const MIN_REASON = 5;

export function CaseView() {
  const id = Number(useParams().id);
  const valid = Number.isInteger(id) && id > 0;
  const detail = useAsync<CaseDetail>(() => (valid ? api.caseDetail(id) : Promise.reject(new Error())), [id]);
  const audit = useAsync<Audit>(() => (valid ? api.audit(id) : Promise.reject(new Error())), [id]);
  const officerName = useOfficerName();
  const [notice, setNotice] = useState<string | null>(null);
  const applicants = useApplicants();

  useEffect(() => {
    document.title = `Case ${valid ? `#${id}` : ""} · Officer console · ${PORTAL}`;
  }, [id, valid]);

  const refresh = (message?: string) => {
    if (message) setNotice(message);
    void detail.reload();
    void audit.reload();
    applicants.refresh(); // resolving evidence can verify the applicant's name
  };

  const crumbs = [{ label: "Officer console", to: "/console" }, { label: valid ? `Case #${id}` : "Case" }];
  if (!valid) {
    return (
      <>
        <PageHeader crumbs={crumbs} title="Case not found" eyebrow="Officer operations" icon="briefcase" />
        <div className="wrap py-6">
          <Alert tone="error">That is not a valid case number.</Alert>
        </div>
      </>
    );
  }

  const c = detail.data;
  const reasons = c ? (c.awaiting_officer_decision ? c.current_evaluation.review_reasons : []) : [];
  return (
    <>
      <PageHeader
        crumbs={crumbs}
        title={`Case #${id}`}
        eyebrow="Officer operations · Case file"
        icon="briefcase"
        actions={
          <Link to="/console" className="btn btn-quiet btn-sm">
            <Icon name="chevron" className="h-3.5 w-3.5 rotate-180" />
            Back to the queue
          </Link>
        }
      >
        {c ? `${c.scheme.name} · ${applicants.name(c.profile_id)}` : "Case record"}
      </PageHeader>
      <div className="wrap space-y-6 py-6 sm:py-8">
        <Loadable loading={detail.loading && !c} error={detail.error} label="Loading the case…">
          {c ? (
            <>
              {c.awaiting_officer_decision ? (
                <section className="rounded-md border border-l-[5px] border-warn-edge bg-warn-bg p-4 sm:p-5" aria-labelledby="why-review">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 id="why-review" className="flex items-center gap-2 text-lg font-bold text-ink">
                      <Icon name="alert" className="h-5 w-5 text-warn" />
                      Why this case needs an officer
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="warn" icon="alert">
                        {c.unresolved_flags.length} unresolved flag{c.unresolved_flags.length === 1 ? "" : "s"}
                      </Badge>
                      <VerdictBadge verdict={c.suggested_verdict} prefix="Suggested:" />
                    </div>
                  </div>
                  {reasons.length ? (
                    <ul className="mt-2 list-disc space-y-1 pl-6">
                      {reasons.map((r, i) => (
                        <li key={i}>{r.message}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2">The evidence has been resolved. The case still needs an officer's decision to close it.</p>
                  )}
                  <p className="mt-3 text-sm text-muted">
                    Resolve each flagged field below, then record a decision in the Decide panel. Approve stays blocked while any blocker remains.
                  </p>
                </section>
              ) : null}

              {notice ? (
                <Alert tone="success" role="status">
                  {notice}
                </Alert>
              ) : null}

              <div className="grid gap-6 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_24rem]">
                <div className="min-w-0 space-y-6">
                  <Panel title="Case summary" id="case-summary" icon="person">
                    <SummaryList
                      rows={[
                        { label: "Case number", value: <span className="font-semibold tabular-nums">#{c.application_id}</span> },
                        {
                          label: "Applicant",
                          value: (
                            <>
                              <span className="font-semibold">{applicants.name(c.profile_id)}</span>
                              {c.profile_label ? <span className="block text-muted">{c.profile_label}</span> : null}
                            </>
                          ),
                        },
                        { label: "Profile ID", value: <span className="font-mono text-sm break-all text-muted" data-profile-id-row="">{c.profile_id}</span> },
                        { label: "Scheme", value: `${c.scheme.name} (ruleset ${c.scheme.ruleset_version})` },
                        { label: "Status", value: <AppStatusBadge status={c.status} /> },
                        { label: "Decision on record", value: <VerdictBadge verdict={c.decision.verdict} /> },
                        ...(c.awaiting_officer_decision ? [{ label: "Suggested verdict", value: <VerdictBadge verdict={c.suggested_verdict} /> }] : []),
                        {
                          label: "Unresolved evidence",
                          value: c.unresolved_flags.length ? (
                            <Badge tone="warn" icon="alert">{`${c.unresolved_flags.length} flagged fact${c.unresolved_flags.length === 1 ? "" : "s"}`}</Badge>
                          ) : (
                            "None"
                          ),
                        },
                        { label: "Last decided", value: `${actorLabel(c.decision.decided_by, applicants.person)} · ${formatTime(c.decision.created_at)}` },
                      ]}
                    />
                  </Panel>

                  <Panel title="Conflicts between documents" id="conflicts" icon="scale" description="The same field, as read from each document. Differences are highlighted.">
                    <Conflicts mismatches={c.current_evaluation.mismatches} />
                  </Panel>

                  <Panel
                    title="Original documents"
                    id="originals"
                    icon="image"
                    description="The images the applicant uploaded. Compare them with what was read before you decide."
                  >
                    <OriginalDocuments documents={c.documents} />
                  </Panel>

                  <Panel
                    title="Evidence to resolve"
                    id="evidence"
                    icon="alert"
                    aside={
                      c.unresolved_flags.length ? (
                        <Badge tone="warn" icon="alert">
                          {c.unresolved_flags.length} unresolved
                        </Badge>
                      ) : (
                        <Badge tone="ok" icon="check">
                          0 unresolved
                        </Badge>
                      )
                    }
                  >
                    {c.unresolved_flags.length === 0 ? (
                      <p className="flex items-center gap-2 text-muted">
                        <Icon name="check" className="h-4 w-4 text-ok" />
                        No flagged evidence is left on this case.
                      </p>
                    ) : (
                      <div className="space-y-5">
                        {c.unresolved_flags.map((f) => (
                          <ResolveFlag
                            key={f.fact_id}
                            caseId={c.application_id}
                            fact={f}
                            officer={officerName}
                            hasImage={!!c.documents.find((d) => d.document_id === f.document_id)?.image_url}
                            onDone={(msg) => refresh(msg)}
                          />
                        ))}
                      </div>
                    )}
                  </Panel>

                  <Panel title="Image quality" id="quality" icon="image">
                    <ImageQualityTable documents={c.documents} />
                  </Panel>

                  <Panel title="Current decision and rules" id="rules" icon="docCheck">
                    <DecisionCard decision={c.decision} officer />
                  </Panel>

                  <Panel title="Audit history" id="audit" icon="clock" description="Every step on this case, oldest first. Nothing is deleted; a new decision supersedes the last.">
                    <Loadable loading={audit.loading && !audit.data} error={audit.error} label="Loading the audit history…">
                      <AuditTimeline events={audit.data?.events ?? []} />
                    </Loadable>
                  </Panel>

                  <Panel title="All facts on file" id="facts" icon="list">
                    <FactsTable facts={c.documents.flatMap((d) => d.facts)} showDocument caption="Every fact on this profile" />
                  </Panel>
                </div>

                <div className="min-w-0 space-y-6">
                  <OfficerIdentity stacked />
                  <Panel title="Decide" id="decide" icon="scale" className="border-t-4 border-t-accent">
                    <DecideForm detail={c} officer={officerName} onDone={(msg) => refresh(msg)} />
                  </Panel>
                </div>
              </div>
            </>
          ) : null}
        </Loadable>
      </div>
    </>
  );
}

/** The kept original image of every document on the profile, with the issuer status. */
function OriginalDocuments({ documents }: { documents: CaseDetail["documents"] }) {
  if (!documents.length) return <p className="text-muted">No documents are on file.</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {documents.map((d) => (
        <li key={d.document_id} id={`original-${d.document_id}`} className="scroll-mt-20 rounded-md border border-line bg-canvas p-3">
          <p className="font-semibold text-ink">{documentLabel(d.document_type)}</p>
          {d.filename ? <p className="truncate text-sm text-muted">{d.filename}</p> : null}
          {d.image_url ? (
            <a href={d.image_url} target="_blank" rel="noopener" className="mt-2 block" aria-label={`Open the original ${documentLabel(d.document_type).toLowerCase()} at full size`}>
              <img
                src={d.image_url}
                alt={`Original ${documentLabel(d.document_type).toLowerCase()} as uploaded`}
                loading="lazy"
                className="max-h-64 w-full rounded border border-line bg-surface object-contain"
              />
              <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold">
                Open full size <Icon name="arrow" className="h-3.5 w-3.5" />
              </span>
            </a>
          ) : (
            <p className="mt-2 text-sm text-muted">The original image of this document was not kept.</p>
          )}
          <p className="mt-2 flex items-start gap-1.5 text-sm text-muted">
            <Icon name="info" className="mt-0.5 h-3.5 w-3.5" />
            <span>{d.issuer_check.message}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Highlight where `value` differs from `base`: the part between their common start and end. */
function DiffValue({ value, base }: { value: string; base: string | null }) {
  if (base === null || base === value) return <>{value}</>;
  let start = 0;
  while (start < value.length && start < base.length && value[start] === base[start]) start++;
  let end = 0;
  while (end < value.length - start && end < base.length - start && value[value.length - 1 - end] === base[base.length - 1 - end]) end++;
  const middle = value.slice(start, value.length - end);
  if (!middle) return <>{value}</>;
  return (
    <>
      {value.slice(0, start)}
      <mark className="rounded-[2px] bg-warn-edge/35 px-0.5 text-ink underline decoration-warn-edge decoration-2 underline-offset-2">{middle}</mark>
      <span className="sr-only"> (differs)</span>
      {value.slice(value.length - end)}
    </>
  );
}

function Conflicts({ mismatches }: { mismatches: Mismatch[] }) {
  if (!mismatches.length)
    return (
      <p className="flex items-center gap-2 text-muted">
        <Icon name="check" className="h-4 w-4 text-ok" />
        The documents agree with each other.
      </p>
    );
  return (
    <div className="space-y-6">
      {mismatches.map((m) => {
        const base = m.groups.length ? showValue(m.field, m.groups[0].value) : null;
        return (
          <div key={m.field}>
            <h3 className="text-lg font-bold">{fieldLabel(m.field)}</h3>
            <p className="text-muted">{m.message}</p>
            <div className={cx("mt-3 grid gap-3", m.groups.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
              {m.groups.map((g, i) => {
                const shown = showValue(m.field, g.value);
                return (
                  <div key={i} className="rounded-md border border-warn-edge bg-surface">
                    <p className="border-b border-warn-edge bg-warn-bg px-4 py-2 text-sm font-semibold text-ink">
                      Value {i + 1} · {g.observations.map((o) => documentLabel(o.document_type)).join(", ")}
                    </p>
                    <p className="px-4 pt-3 font-mono text-xl font-bold break-words text-ink">{i === 0 ? shown : <DiffValue value={shown} base={base} />}</p>
                    <ul className="space-y-1 px-4 pt-2 pb-3 text-sm">
                      {g.observations.map((o) => (
                        <li key={o.fact_id} className="flex items-start gap-1.5">
                          <Icon name="doc" className="mt-1 h-3.5 w-3.5 text-muted" />
                          <span>
                            {documentLabel(o.document_type)} <span className="text-muted">· confidence {o.confidence.toFixed(2)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ReasonField({ id, value, onChange, error }: { id: string; value: string; onChange: (v: string) => void; error?: string | null }) {
  const length = value.trim().length;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        Reason
        <Req />
      </label>
      <textarea
        id={id}
        className="input min-h-[5.5rem]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
      />
      <span id={`${id}-hint`} className={cx("hint flex flex-wrap justify-between gap-x-3", error && "font-semibold text-bad")}>
        <span>{error ?? `At least ${MIN_REASON} characters. It is recorded in the audit history.`}</span>
        {!error ? <span className={cx("tabular-nums", length >= MIN_REASON ? "text-ok" : "text-muted")}>{length} characters</span> : null}
      </span>
    </div>
  );
}

function checkInputs(officer: string, reason: string): string | null {
  if (!officer.trim()) return "Sign in as an officer first.";
  if (reason.trim().length < MIN_REASON) return `Type a reason of at least ${MIN_REASON} characters.`;
  return null;
}

function ChoiceLabel({ checked, disabled, children }: { checked: boolean; disabled?: boolean; children: ReactNode }) {
  return <label className={cx("choice items-start", disabled ? "choice-off" : checked && "choice-on")}>{children}</label>;
}

function ResolveFlag({
  caseId,
  fact,
  officer,
  hasImage,
  onDone,
}: {
  caseId: number;
  fact: Fact;
  officer: string;
  hasImage: boolean;
  onDone: (msg: string) => void;
}) {
  const [resolution, setResolution] = useState<"confirm" | "reject">("confirm");
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const reasonId = useId();
  const title = `${fieldLabel(fact.field)} on the ${documentLabel(fact.document_type).toLowerCase()}`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const local = checkInputs(officer, reason);
    if (local) return setProblem(local);
    setBusy(true);
    setProblem(null);
    try {
      const r = await api.resolveEvidence(caseId, { fact_id: fact.fact_id, resolution, reason: reason.trim(), officer: officer.trim() });
      onDone(`Evidence ${resolution === "confirm" ? "confirmed" : "rejected"}: ${title}. Suggested verdict now: ${verdictLabel(r.suggested_verdict)}. ${r.status === "awaiting officer decision" ? "The case still waits for your decision." : ""}`);
    } catch (exc) {
      setProblem(errorText(exc));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-md border border-line border-l-[5px] border-l-warn-edge p-4" noValidate aria-label={`Resolve ${title}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{title}</h3>
        <span className="flex flex-wrap items-center gap-2">
          {hasImage ? (
            <a href={`#original-${fact.document_id}`} className="text-sm font-semibold">
              See the original image
            </a>
          ) : null}
          <SourceBadge fact={fact} />
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-muted">Value read</span>
        <strong className="font-mono text-lg break-words">{showValue(fact.field, fact.value)}</strong>
        <span className="text-sm text-muted">confidence {fact.confidence.toFixed(2)}</span>
      </div>
      {fact.flag_reasons.length ? (
        <div className="mt-3 rounded-[4px] bg-warn-bg px-3 py-2">
          <p className="text-sm font-semibold text-ink">Why it was flagged</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink">
            {fact.flag_reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <fieldset className="mt-4">
        <legend className="field-label">
          Resolution
          <Req />
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["confirm", "Confirm: the value is right"],
              ["reject", "Reject: the value is wrong"],
            ] as const
          ).map(([value, label]) => (
            <ChoiceLabel key={value} checked={resolution === value}>
              <input
                type="radio"
                name={`res-${fact.fact_id}`}
                value={value}
                checked={resolution === value}
                onChange={() => setResolution(value)}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
              />
              {label}
            </ChoiceLabel>
          ))}
        </div>
      </fieldset>
      <div className="mt-4">
        <ReasonField id={reasonId} value={reason} onChange={setReason} error={problem} />
      </div>
      <button type="submit" className="btn btn-primary mt-4" disabled={busy}>
        <Icon name="check" />
        {busy ? "Recording…" : "Record resolution"}
      </button>
    </form>
  );
}

function DecideForm({ detail, officer, onDone }: { detail: CaseDetail; officer: string; onDone: (msg: string) => void }) {
  const [action, setAction] = useState<"approve" | "reject" | "override">(detail.can_approve ? "approve" : "reject");
  const [overrideTo, setOverrideTo] = useState<"approve" | "reject">("approve");
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const reasonId = useId();
  const overrideId = useId();

  useEffect(() => {
    if (action === "approve" && !detail.can_approve) setAction("reject");
  }, [detail.can_approve, action]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const local = checkInputs(officer, reason);
    if (local) return setProblem(local);
    setBusy(true);
    setProblem(null);
    try {
      const d = await api.decide(detail.application_id, {
        action,
        verdict: action === "override" ? overrideTo : undefined,
        reason: reason.trim(),
        officer: officer.trim(),
      });
      setReason("");
      onDone(`Decision recorded: ${verdictLabel(d.verdict)} (decision #${d.decision_id}). The earlier decisions are kept in the audit history.`);
    } catch (exc) {
      setProblem(errorText(exc));
    } finally {
      setBusy(false);
    }
  };

  const options = [
    { value: "approve" as const, label: "Approve", note: "Grant the application.", disabled: !detail.can_approve },
    { value: "reject" as const, label: "Reject", note: "Refuse the application.", disabled: false },
    { value: "override" as const, label: "Override the rules", note: "Record a verdict the rules did not reach.", disabled: false },
  ];
  const outcome = action === "override" ? verdictLabel(overrideTo) : action === "approve" ? "Approved" : "Not eligible";

  return (
    <form onSubmit={submit} className="space-y-4" noValidate aria-label="Record an officer decision">
      <RequiredNote />
      {!detail.awaiting_officer_decision ? <Alert tone="info">This case is {detail.status}. A new decision supersedes the current one; nothing is deleted.</Alert> : null}
      {detail.approve_blockers.length ? (
        <Alert tone="warning" title="Approve is blocked">
          <ul className="list-disc pl-5">
            {detail.approve_blockers.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </Alert>
      ) : null}
      <fieldset>
        <legend className="field-label">
          Action
          <Req />
        </legend>
        <div className="flex flex-col gap-2">
          {options.map((o) => (
            <ChoiceLabel key={o.value} checked={action === o.value} disabled={o.disabled}>
              <input
                type="radio"
                name="officer-action"
                value={o.value}
                checked={action === o.value}
                disabled={o.disabled}
                onChange={() => setAction(o.value)}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
              />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-1.5 font-semibold">
                  {o.label}
                  {o.disabled ? (
                    <span className="inline-flex items-center gap-1 text-sm font-normal">
                      <Icon name="lock" className="h-3.5 w-3.5" />
                      (blocked)
                    </span>
                  ) : null}
                </span>
                <span className="block text-sm text-muted">{o.note}</span>
              </span>
            </ChoiceLabel>
          ))}
        </div>
      </fieldset>
      {action === "override" ? (
        <div>
          <label htmlFor={overrideId} className="field-label">
            Override to
            <Req />
          </label>
          <select id={overrideId} className="input" value={overrideTo} onChange={(e) => setOverrideTo(e.target.value as "approve" | "reject")}>
            <option value="approve">Approved</option>
            <option value="reject">Not eligible</option>
          </select>
        </div>
      ) : null}
      <ReasonField id={reasonId} value={reason} onChange={setReason} error={problem} />
      <div className="rounded-md border border-line bg-canvas p-3 text-sm" aria-live="polite">
        <p className="font-semibold text-ink">Before you record</p>
        <p className="mt-0.5 text-muted">
          Verdict: <strong className="text-ink">{outcome}</strong> · Officer: <strong className="text-ink">{officer.trim() || "not entered"}</strong>
        </p>
        <p className="mt-0.5 text-muted">The decision goes into the audit history and cannot be edited. A later decision supersedes it.</p>
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={busy}>
        <Icon name="scale" />
        {busy ? "Recording…" : "Record decision"}
      </button>
    </form>
  );
}
