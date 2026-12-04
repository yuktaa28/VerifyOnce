import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { formatTime, verdictLabel } from "../format";
import type { QueueRow, Verdict } from "../types";
import { useApplicants } from "../components/applicants";
import { PORTAL } from "../components/Layout";
import { OfficerIdentity, useOfficerName } from "../components/officer";
import { AppStatusBadge, Badge, EmptyState, Icon, Loadable, PageHeader, Panel, VerdictBadge, cx, useAsync, type IconName } from "../components/ui";

const AWAITING = "awaiting officer decision";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: AWAITING, label: "Awaiting officer" },
  { value: "decided automatically", label: "Decided automatically" },
  { value: "decided by officer", label: "Decided by officer" },
];
const VERDICT_FILTERS: { value: "" | Verdict; label: string }[] = [
  { value: "", label: "Any verdict" },
  { value: "needs_human_review", label: "Needs officer review" },
  { value: "approve", label: "Approved" },
  { value: "reject", label: "Not eligible" },
];
const SORTS = [
  { value: "", label: "Needs attention first" },
  { value: "newest", label: "Most recently decided" },
  { value: "oldest", label: "Least recently decided" },
  { value: "case", label: "Case number" },
];

function sortRows(rows: QueueRow[], sort: string): QueueRow[] {
  const indexed = rows.map((r, i) => ({ r, i }));
  const time = (r: QueueRow) => new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(r.decided_at) ? r.decided_at : `${r.decided_at}Z`).getTime() || 0;
  indexed.sort((a, b) => {
    if (sort === "newest") return time(b.r) - time(a.r) || a.i - b.i;
    if (sort === "oldest") return time(a.r) - time(b.r) || a.i - b.i;
    if (sort === "case") return a.r.application_id - b.r.application_id;
    const wait = Number(b.r.status === AWAITING) - Number(a.r.status === AWAITING);
    return wait || b.r.unresolved_flags - a.r.unresolved_flags || a.i - b.i;
  });
  return indexed.map((x) => x.r);
}

export function Console() {
  const [params, setParams] = useSearchParams();
  const statusFilter = params.get("status") ?? "";
  const verdictFilter = params.get("verdict") ?? "";
  const query = params.get("q") ?? "";
  const sort = params.get("sort") ?? "";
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

  const needle = query.trim().toLowerCase().replace(/^#/, "");
  const matches = (r: QueueRow) =>
    !needle ||
    String(r.application_id) === needle ||
    applicants.name(r.profile_id).toLowerCase().includes(needle) ||
    r.scheme_name.toLowerCase().includes(needle);
  const shown = sortRows(
    rows.filter((r) => (!statusFilter || r.status === statusFilter) && (!verdictFilter || r.verdict === verdictFilter) && matches(r)),
    sort,
  );
  const filtered = !!(statusFilter || verdictFilter || needle);
  const awaiting = counts[AWAITING] ?? 0;
  const flagsOpen = rows.filter((r) => r.status === AWAITING).reduce((n, r) => n + r.unresolved_flags, 0);

  const stats: { label: string; value: number; status: string; icon: IconName; tone: string; note?: string }[] = [
    { label: "Total applications", value: counts[""] ?? 0, status: "", icon: "list", tone: "plain" },
    { label: "Awaiting officer review", value: awaiting, status: AWAITING, icon: "clock", tone: awaiting ? "warn" : "plain", note: `${flagsOpen} unresolved flag${flagsOpen === 1 ? "" : "s"}` },
    { label: "Decided automatically", value: counts["decided automatically"] ?? 0, status: "decided automatically", icon: "scale", tone: "plain" },
    { label: "Decided by officers", value: counts["decided by officer"] ?? 0, status: "decided by officer", icon: "briefcase", tone: "plain" },
  ];

  return (
    <>
      <PageHeader crumbs={[{ label: "Officer console" }]} title="Officer console" eyebrow="Officer operations" icon="briefcase">
        Cases awaiting an officer come first. Nothing automatic can close them: each needs an approve, reject or override with a
        typed reason.
      </PageHeader>
      <div className="wrap space-y-6 py-6 sm:py-8">
        <section aria-labelledby="queue-summary">
          <h2 id="queue-summary" className="sr-only">
            Queue summary
          </h2>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => {
              const active = statusFilter === s.status;
              return (
                <li key={s.label}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter("status", s.status)}
                    className={cx(
                      "flex h-full w-full flex-col items-start rounded-md border p-4 text-left transition-colors",
                      s.tone === "warn" ? "border-warn-edge bg-warn-bg hover:brightness-[0.98]" : "border-line bg-surface hover:bg-band",
                      active && "ring-2 ring-accent ring-offset-2",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                      <Icon name={s.icon} className={cx("h-4 w-4", s.tone === "warn" ? "text-warn" : "text-muted")} />
                      {s.label}
                    </span>
                    <span className="mt-1 text-3xl font-bold text-ink tabular-nums">{queue.data ? s.value : "…"}</span>
                    {s.note && queue.data ? <span className="text-sm text-muted">{s.note}</span> : null}
                    <span className="sr-only">{active ? ", filter applied" : ", show these cases"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <OfficerIdentity name={officerName} onName={setOfficerName} />

        <Panel
          title="Review queue"
          id="queue-heading"
          icon="list"
          description={queue.data ? `Showing ${shown.length} of ${rows.length} applications` : undefined}
          aside={
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => void queue.reload()}>
              <Icon name="refresh" />
              Refresh
            </button>
          }
        >
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
              <div>
                <label htmlFor="queue-search" className="field-label">
                  Search
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
                    <Icon name="search" />
                  </span>
                  <input
                    id="queue-search"
                    type="search"
                    className="input pl-9"
                    value={query}
                    placeholder="Applicant, scheme or case number"
                    autoComplete="off"
                    aria-describedby="queue-search-hint"
                    onChange={(e) => setFilter("q", e.target.value)}
                  />
                </div>
                <span id="queue-search-hint" className="hint">
                  Matches the applicant's name, the scheme, or an exact case number such as 2.
                </span>
              </div>
              <div>
                <label htmlFor="verdict-filter" className="field-label">
                  Latest verdict
                </label>
                <select id="verdict-filter" className="input" value={verdictFilter} onChange={(e) => setFilter("verdict", e.target.value)}>
                  {VERDICT_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                      {f.value ? ` (${counts[`v:${f.value}`] ?? 0})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="queue-sort" className="field-label">
                  Sort by
                </label>
                <select id="queue-sort" className="input" value={sort} onChange={(e) => setFilter("sort", e.target.value)}>
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <fieldset>
              <legend className="field-label">Filter by status</legend>
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((f) => (
                  <button key={f.value} type="button" aria-pressed={statusFilter === f.value} onClick={() => setFilter("status", f.value)} className="chip">
                    {f.label} <span className="count">{counts[f.value] ?? 0}</span>
                  </button>
                ))}
                {filtered ? (
                  <button type="button" className="chip border-dashed text-accent" onClick={() => setParams(sort ? { sort } : {}, { replace: true })}>
                    <Icon name="cross" className="h-3.5 w-3.5" />
                    Clear filters
                  </button>
                ) : null}
              </div>
            </fieldset>
          </div>

          <div className="mt-5" aria-live="polite">
            <Loadable loading={queue.loading && !queue.data} error={queue.error} label="Loading the queue…">
              {shown.length === 0 ? (
                <EmptyState icon="search" title="No applications match these filters.">
                  Change the search or the filters, or clear them to see every application.
                </EmptyState>
              ) : (
                <>
                  <div className="table-wrap hidden md:block">
                    <table className="data-table">
                      <caption className="sr-only">Applications in the review queue</caption>
                      <thead>
                        <tr>
                          <th scope="col">Case</th>
                          <th scope="col">Scheme</th>
                          <th scope="col">Status and latest verdict</th>
                          <th scope="col" className="whitespace-normal">
                            Unresolved flags
                          </th>
                          <th scope="col">
                            <span className="sr-only">Open</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((r) => {
                          const waiting = r.status === AWAITING;
                          return (
                            <tr key={r.application_id} className={cx(waiting && "row-attention")}>
                              <th scope="row" className="min-w-[13rem] font-normal">
                                <span className="font-bold">
                                  <span className="font-normal text-muted tabular-nums">#{r.application_id}</span> {applicants.name(r.profile_id)}
                                </span>
                                {r.profile_label ? <span className="block text-sm text-muted">{r.profile_label}</span> : null}
                              </th>
                              <td className="min-w-[8rem]">{r.scheme_name}</td>
                              <td>
                                <div className="flex flex-col items-start gap-1.5">
                                  <AppStatusBadge status={r.status} />
                                  <VerdictBadge verdict={r.verdict} />
                                  {waiting && r.suggested_verdict !== r.verdict ? (
                                    <span className="text-sm whitespace-nowrap text-muted">Suggested: {verdictLabel(r.suggested_verdict)}</span>
                                  ) : null}
                                  <span className="text-sm whitespace-nowrap text-muted">{formatTime(r.decided_at)}</span>
                                </div>
                              </td>
                              <td>
                                <Flags n={r.unresolved_flags} />
                              </td>
                              <td className="text-right">
                                <Link
                                  to={`/console/case/${r.application_id}`}
                                  className={cx("btn btn-sm whitespace-nowrap", waiting ? "btn-primary" : "btn-secondary")}
                                  aria-label={`Open case ${r.application_id}, ${applicants.person(r.profile_id)}`}
                                >
                                  {waiting ? "Review" : "Open"}
                                  <Icon name="chevron" className="h-3.5 w-3.5" />
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <ul className="space-y-3 md:hidden">
                    {shown.map((r) => {
                      const waiting = r.status === AWAITING;
                      return (
                        <li key={r.application_id} className={cx("rounded-md border p-4", waiting ? "border-l-[5px] border-warn-edge" : "border-line")}>
                          <p className="font-bold break-words">
                            <span className="font-normal text-muted">#{r.application_id}</span> {applicants.name(r.profile_id)}
                          </p>
                          {r.profile_label ? <p className="text-sm text-muted">{r.profile_label}</p> : null}
                          <p className="mt-1">{r.scheme_name}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <AppStatusBadge status={r.status} />
                            <VerdictBadge verdict={r.verdict} />
                            <Flags n={r.unresolved_flags} />
                          </div>
                          <p className="mt-1 text-sm text-muted">{formatTime(r.decided_at)}</p>
                          <Link
                            to={`/console/case/${r.application_id}`}
                            className={cx("btn mt-3 w-full", waiting ? "btn-primary" : "btn-secondary")}
                            aria-label={`Open case ${r.application_id}, ${applicants.person(r.profile_id)}`}
                          >
                            {waiting ? "Review case" : "Open case"}
                          </Link>
                        </li>
                      );
                    })}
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

function Flags({ n }: { n: number }) {
  if (!n)
    return (
      <span className="inline-flex items-center gap-1 text-sm text-muted">
        <Icon name="check" className="h-3.5 w-3.5" />
        None
      </span>
    );
  return (
    <Badge tone="warn" icon="alert" className="text-xs">
      {n} unresolved
    </Badge>
  );
}
