import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { formatTime, verdictLabel } from "../format";
import type { QueueRow, Verdict } from "../types";
import { useApplicants } from "../components/applicants";
import { PORTAL } from "../components/Layout";
import { OfficerIdentity, useOfficerName } from "../components/officer";
import { AppStatusBadge, Loadable, PageHeader, Panel, VerdictBadge, cx, useAsync } from "../components/ui";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "awaiting officer decision", label: "Awaiting officer" },
  { value: "decided automatically", label: "Decided automatically" },
  { value: "decided by officer", label: "Decided by officer" },
];
const VERDICT_FILTERS: { value: "" | Verdict; label: string }[] = [
  { value: "", label: "Any verdict" },
  { value: "needs_human_review", label: "Needs officer review" },
  { value: "approve", label: "Approved" },
  { value: "reject", label: "Not eligible" },
];

export function Console() {
  const [params, setParams] = useSearchParams();
  const statusFilter = params.get("status") ?? "";
  const verdictFilter = params.get("verdict") ?? "";
  const queue = useAsync<QueueRow[]>(() => api.queue(), []);
  const [officerName, setOfficerName] = useOfficerName();
  const applicants = useApplicants();

  useEffect(() => {
    document.title = `Officer console · ${PORTAL}`;
  }, []);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const rows = queue.data ?? [];
  const counts = useMemo(() => {
    const c: Record<string, number> = { "": rows.length };
    for (const r of rows) {
      c[r.status] = (c[r.status] ?? 0) + 1;
      c[`v:${r.verdict}`] = (c[`v:${r.verdict}`] ?? 0) + 1;
    }
    return c;
  }, [rows]);
  const shown = rows.filter((r) => (!statusFilter || r.status === statusFilter) && (!verdictFilter || r.verdict === verdictFilter));

  const stats = [
    { label: "All applications", value: counts[""] ?? 0, strong: false },
    { label: "Awaiting officer", value: counts["awaiting officer decision"] ?? 0, strong: true },
    { label: "Decided automatically", value: counts["decided automatically"] ?? 0, strong: false },
    { label: "Decided by officer", value: counts["decided by officer"] ?? 0, strong: false },
  ];

  return (
    <>
      <PageHeader crumbs={[{ label: "Officer console" }]} title="Officer console">
        Cases awaiting an officer come first. Nothing automatic can close them: each needs an approve, reject or override with a
        typed reason.
      </PageHeader>
      <div className="wrap space-y-6 py-6">
        <OfficerIdentity name={officerName} onName={setOfficerName} />

        <section aria-labelledby="queue-summary">
          <h2 id="queue-summary" className="sr-only">
            Queue summary
          </h2>
          <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
            {stats.map((c) => (
              <div key={c.label} className={cx("p-4", c.strong && c.value > 0 ? "bg-warn-bg" : "bg-surface")}>
                <dt className="text-muted">{c.label}</dt>
                <dd className="text-3xl font-bold tabular-nums">{queue.data ? c.value : "…"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Panel
          title="Review queue"
          id="queue-heading"
          aside={
            <button type="button" className="btn btn-quiet" onClick={() => void queue.reload()}>
              Refresh
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <fieldset>
              <legend className="field-label">Filter by status</legend>
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    aria-pressed={statusFilter === f.value}
                    onClick={() => setFilter("status", f.value)}
                    className={cx(
                      "min-h-[44px] border px-3 py-1.5 font-semibold",
                      statusFilter === f.value ? "border-accent bg-accent text-on-accent" : "border-edge bg-surface text-ink hover:bg-band",
                    )}
                  >
                    {f.label} <span className="tabular-nums">({counts[f.value] ?? 0})</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="verdict-filter" className="field-label">
                Latest verdict
              </label>
              <select id="verdict-filter" className="input md:w-60" value={verdictFilter} onChange={(e) => setFilter("verdict", e.target.value)}>
                {VERDICT_FILTERS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                    {f.value ? ` (${counts[`v:${f.value}`] ?? 0})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <Loadable loading={queue.loading && !queue.data} error={queue.error} label="Loading the queue…">
              {shown.length === 0 ? (
                <p className="text-muted">No applications match these filters.</p>
              ) : (
                <>
                  <div className="table-wrap hidden md:block">
                    <table className="data-table">
                      <caption className="sr-only">Applications in the review queue</caption>
                      <thead>
                        <tr>
                          <th scope="col">Case</th>
                          <th scope="col">Scheme</th>
                          <th scope="col">Status</th>
                          <th scope="col">Latest verdict</th>
                          <th scope="col">Flags</th>
                          <th scope="col">
                            <span className="sr-only">Open</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((r) => (
                          <tr key={r.application_id}>
                            <th scope="row" className="min-w-[14rem] font-normal">
                              <span className="font-bold">
                                <span className="font-normal text-muted">#{r.application_id}</span> {applicants.name(r.profile_id)}
                              </span>
                              {r.profile_label ? <span className="block text-sm text-muted">{r.profile_label}</span> : null}
                            </th>
                            <td>{r.scheme_name}</td>
                            <td>
                              <AppStatusBadge status={r.status} />
                              <span className="mt-1 block text-sm whitespace-nowrap text-muted">{formatTime(r.decided_at)}</span>
                            </td>
                            <td>
                              <VerdictBadge verdict={r.verdict} />
                              {r.status === "awaiting officer decision" && r.suggested_verdict !== r.verdict ? (
                                <span className="mt-1 block text-sm text-muted">Suggested: {verdictLabel(r.suggested_verdict)}</span>
                              ) : null}
                            </td>
                            <td className="tabular-nums">{r.unresolved_flags}</td>
                            <td>
                              <Link to={`/console/case/${r.application_id}`} className="btn btn-secondary px-3" aria-label={`Open case ${r.application_id}, ${applicants.person(r.profile_id)}`}>
                                Open
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="space-y-3 md:hidden">
                    {shown.map((r) => (
                      <li key={r.application_id} className="border border-line p-4">
                        <p className="font-bold">
                          <span className="font-normal text-muted">#{r.application_id}</span> {applicants.name(r.profile_id)}
                        </p>
                        {r.profile_label ? <p className="text-sm text-muted">{r.profile_label}</p> : null}
                        <p className="mt-1">{r.scheme_name}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <AppStatusBadge status={r.status} />
                          <VerdictBadge verdict={r.verdict} />
                        </div>
                        <p className="mt-1 text-sm text-muted">{r.unresolved_flags} unresolved flag(s)</p>
                        <Link to={`/console/case/${r.application_id}`} className="btn btn-secondary mt-3 w-full" aria-label={`Open case ${r.application_id}, ${applicants.person(r.profile_id)}`}>
                          Open case
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Loadable>
          </div>
        </Panel>
      </div>
    </>
  );
}
