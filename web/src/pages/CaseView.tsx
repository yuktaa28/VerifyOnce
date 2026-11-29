import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { useParams } from "react-router-dom";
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
  const [officerName, setOfficerName] = useOfficerName();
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
        <PageHeader crumbs={crumbs} title="Case not found" />
        <div className="wrap py-6">
          <Alert tone="error">That is not a valid case number.</Alert>
        </div>
      </>
    );
  }

  const c = detail.data;
  return (
    <>
      <PageHeader crumbs={crumbs} title={`Case #${id}`}>
        {c ? `${c.scheme.name} · ${applicants.name(c.profile_id)}` : "Case record"}
      </PageHeader>
      <div className="wrap space-y-6 py-6">
        <Loadable loading={detail.loading && !c} error={detail.error} label="Loading the case…">
          {c ? (
            <>
              <Panel title="Case summary" id="case-summary">
                <SummaryList
                  rows={[
                    { label: "Case number", value: `#${c.application_id}` },
                    {
                      label: "Applicant",
                      value: (
                        <>
                          {applicants.name(c.profile_id)}
                          {c.profile_label ? <span className="block text-muted">{c.profile_label}</span> : null}
                        </>
                      ),
                    },
                    { label: "Profile ID", value: <span className="font-mono text-sm text-muted" data-profile-id-row="">{c.profile_id}</span> },
                    { label: "Scheme", value: `${c.scheme.name} (ruleset ${c.scheme.ruleset_version})` },
                    { label: "Status", value: <AppStatusBadge status={c.status} /> },
                    { label: "Decision on record", value: <VerdictBadge verdict={c.decision.verdict} /> },
                    ...(c.awaiting_officer_decision ? [{ label: "Suggested verdict", value: <VerdictBadge verdict={c.suggested_verdict} /> }] : []),
                    { label: "Unresolved evidence", value: `${c.unresolved_flags.length} flagged fact${c.unresolved_flags.length === 1 ? "" : "s"}` },
                    { label: "Last decided", value: `${actorLabel(c.decision.decided_by, applicants.person)} · ${formatTime(c.decision.created_at)}` },
                  ]}
                />
              </Panel>

              <OfficerIdentity name={officerName} onName={setOfficerName} />

              {notice ? (
                <Alert tone="success" role="status">
                  {notice}
                </Alert>
              ) : null}

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="min-w-0 space-y-6 lg:col-span-2">
                  <Panel title="Conflicts between documents" id="conflicts">
                    <Conflicts mismatches={c.current_evaluation.mismatches} />
                  </Panel>

                  <Panel title="Image quality" id="quality">
                    <ImageQualityTable documents={c.documents} />
                  </Panel>

                  <Panel title="Evidence to resolve" id="evidence" aside={<span className="text-muted">{c.unresolved_flags.length} unresolved</span>}>
                    {c.unresolved_flags.length === 0 ? (
                      <p className="text-muted">No flagged evidence is left on this case.</p>
                    ) : (
                      <div className="space-y-5">
                        {c.unresolved_flags.map((f) => (
                          <ResolveFlag key={f.fact_id} caseId={c.application_id} fact={f} officer={officerName} onDone={(msg) => refresh(msg)} />
                        ))}
                      </div>
                    )}
                  </Panel>
                </div>

                <div className="min-w-0">
                  <Panel title="Decide" id="decide">
                    <DecideForm detail={c} officer={officerName} onDone={(msg) => refresh(msg)} />
                  </Panel>
                </div>
              </div>

              <Panel title="Audit history" id="audit">
                <Loadable loading={audit.loading && !audit.data} error={audit.error} label="Loading the audit history…">
                  <AuditTimeline events={audit.data?.events ?? []} />
                </Loadable>
              </Panel>

              <Panel title="Current decision and rules" id="rules">
                <DecisionCard decision={c.decision} officer />
              </Panel>

              <Panel title="All facts on file" id="facts">
                <FactsTable facts={c.documents.flatMap((d) => d.facts)} showDocument caption="Every fact on this profile" />
              </Panel>
            </>
          ) : null}
        </Loadable>
      </div>
    </>
  );
}

function Conflicts({ mismatches }: { mismatches: Mismatch[] }) {
  if (!mismatches.length) return <p className="text-muted">The documents agree with each other.</p>;
  return (
    <div className="space-y-5">
      {mismatches.map((m) => (
        <div key={m.field}>
          <h3 className="text-lg font-bold">{fieldLabel(m.field)}</h3>
          <p className="text-muted">{m.message}</p>
          <div className={cx("mt-3 grid gap-3", m.groups.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
            {m.groups.map((g, i) => (
              <div key={i} className="border border-l-[6px] border-warn-edge bg-warn-bg p-4">
                <p className="text-sm font-semibold text-muted">Value {i + 1}</p>
                <p className="text-lg font-bold break-words">{showValue(m.field, g.value)}</p>
                <ul className="mt-2 space-y-1">
                  {g.observations.map((o) => (
                    <li key={o.fact_id}>
                      {documentLabel(o.document_type)} <span className="text-muted">· confidence {o.confidence.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ReasonField({ id, value, onChange, error }: { id: string; value: string; onChange: (v: string) => void; error?: string | null }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        Reason
        <Req />
      </label>
      <textarea
        id={id}
        className="input min-h-[5rem]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
      />
      <span id={`${id}-hint`} className={cx("hint", error && "font-semibold text-bad")}>
        {error ?? `At least ${MIN_REASON} characters. It is recorded in the audit history.`}
      </span>
    </div>
  );
}

function checkInputs(officer: string, reason: string): string | null {
  if (!officer.trim()) return "Enter your officer name in Officer details first.";
  if (reason.trim().length < MIN_REASON) return `Type a reason of at least ${MIN_REASON} characters.`;
  return null;
}

function ChoiceLabel({ checked, disabled, children }: { checked: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <label
      className={cx(
        "flex min-h-[44px] items-center gap-2 border px-3 py-2 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus",
        disabled ? "cursor-not-allowed border-line bg-band text-muted" : "cursor-pointer border-edge",
        checked && !disabled && "border-accent bg-accent-soft",
      )}
    >
      {children}
    </label>
  );
}

function ResolveFlag({ caseId, fact, officer, onDone }: { caseId: number; fact: Fact; officer: string; onDone: (msg: string) => void }) {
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
    <form onSubmit={submit} className="border border-line p-4" noValidate aria-label={`Resolve ${title}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{title}</h3>
        <SourceBadge fact={fact} />
      </div>
      <p className="mt-1">
        Value <strong>{showValue(fact.field, fact.value)}</strong> <span className="text-muted">· confidence {fact.confidence.toFixed(2)}</span>
      </p>
      {fact.flag_reasons.length ? (
        <ul className="mt-2 list-disc pl-6 text-warn">
          {fact.flag_reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      ) : null}
      <fieldset className="mt-3">
        <legend className="field-label">
          Resolution
          <Req />
        </legend>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {(
            [
              ["confirm", "Confirm: the value is right"],
              ["reject", "Reject: the value is wrong"],
            ] as const
          ).map(([value, label]) => (
            <ChoiceLabel key={value} checked={resolution === value}>
              <input type="radio" name={`res-${fact.fact_id}`} value={value} checked={resolution === value} onChange={() => setResolution(value)} className="h-4 w-4 accent-[var(--color-accent)]" />
              {label}
            </ChoiceLabel>
          ))}
        </div>
      </fieldset>
      <div className="mt-3">
        <ReasonField id={reasonId} value={reason} onChange={setReason} error={problem} />
      </div>
      <button type="submit" className="btn btn-primary mt-3" disabled={busy}>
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
    { value: "approve" as const, label: "Approve", disabled: !detail.can_approve },
    { value: "reject" as const, label: "Reject", disabled: false },
    { value: "override" as const, label: "Override the rules", disabled: false },
  ];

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
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              {o.label}
              {o.disabled ? <span className="text-sm">(blocked)</span> : null}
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
      <button type="submit" className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Recording…" : "Record decision"}
      </button>
    </form>
  );
}
