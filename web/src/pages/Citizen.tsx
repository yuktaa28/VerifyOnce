import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { ApiError, api, demoPin } from "../api";
import { DOCUMENT_TYPES } from "../format";
import { Msg, T, useI18n } from "../i18n";
import { useLabels, type Labels } from "../labels";
import type { Audit, Decision, DemoDocument, Profile, ProfileApplication, ProfileDocument, Scheme, SchemeRule, UploadResult, Verdict } from "../types";
import { useApplicants } from "../components/applicants";
import { usePageTitle } from "../components/Layout";
import { useSystem } from "../components/status";
import { AuditTimeline, DecisionCard, FactsTable, PossibleSchemes, QualityLine } from "../components/tables";
import {
  Alert,
  AppStatusBadge,
  Badge,
  EmptyState,
  Icon,
  IconTile,
  Loadable,
  PageHeader,
  Panel,
  Req,
  RequiredNote,
  SourceBadge,
  Spinner,
  Steps,
  VerdictBadge,
  cx,
  errorText,
  useAsync,
  type IconName,
  type TagTone,
} from "../components/ui";

const PROFILE_ID = /^[A-Za-z0-9_-]{2,40}$/;
const MAX_MB = 3;

const TASKS: { path: string; key: string; icon: IconName }[] = [
  { path: "/citizen/upload", key: "citizen.task.upload", icon: "upload" },
  { path: "/citizen/apply", key: "citizen.task.apply", icon: "docCheck" },
  { path: "/citizen/track", key: "citizen.task.track", icon: "clock" },
];

const DOC_ICON: Record<string, IconName> = { identity_card: "person", income_certificate: "doc", marksheet: "list" };

function useProfileParam(): [string, (id: string) => void, string] {
  const [params, setParams] = useSearchParams();
  const profileId = params.get("profile") ?? "";
  const choose = (id: string) => {
    const next = new URLSearchParams(params);
    if (id) next.set("profile", id);
    else next.delete("profile");
    setParams(next);
  };
  return [profileId, choose, profileId ? `?profile=${encodeURIComponent(profileId)}` : ""];
}

/** An error from the API or the page, translated when its sentence is in the catalogue. */
function ErrorText({ text }: { text: string }) {
  return <Msg text={text} />;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

// --- Document status, shared by the dashboard, upload and apply pages ------------------

type DocState = "none" | "verified" | "flagged" | "rejected" | "uploaded";
const DOC_STATE: Record<DocState, { tone: TagTone; icon: IconName; key: string }> = {
  none: { tone: "plain", icon: "upload", key: "citizen.doc.none" },
  verified: { tone: "ok", icon: "check", key: "citizen.doc.verified" },
  flagged: { tone: "warn", icon: "alert", key: "citizen.doc.flagged" },
  rejected: { tone: "bad", icon: "cross", key: "citizen.doc.rejected" },
  uploaded: { tone: "info", icon: "clock", key: "citizen.doc.uploaded" },
};

/** The latest document of each type, and what state its fields are in. */
function documentStates(profile: Profile | null) {
  return DOCUMENT_TYPES.map((type) => {
    const docs = (profile?.documents ?? []).filter((d) => d.document_type === type);
    const doc: ProfileDocument | undefined = docs[docs.length - 1];
    if (!doc) return { type, doc, state: "none" as DocState, verified: 0, total: 0 };
    const facts = doc.facts;
    const verified = facts.filter((f) => f.verification_status === "verified").length;
    const state: DocState = facts.some((f) => f.verification_status === "flagged")
      ? "flagged"
      : facts.some((f) => f.verification_status === "rejected")
        ? "rejected"
        : facts.length && verified === facts.length
          ? "verified"
          : "uploaded";
    return { type, doc, state, verified, total: facts.length };
  });
}

function DocStateBadge({ state }: { state: DocState }) {
  const { t } = useI18n();
  const s = DOC_STATE[state];
  return (
    <Badge tone={s.tone} icon={s.icon} className="text-xs whitespace-normal">
      {t(s.key)}
    </Badge>
  );
}

/** One row per document type: on file or not, verified or flagged, with a way to upload. */
function DocChecklist({ profile, query, compact = false }: { profile: Profile | null; query: string; compact?: boolean }) {
  const L = useLabels();
  const { t } = L;
  const rows = documentStates(profile);
  return (
    <ul className={cx("grid gap-3", compact ? "sm:grid-cols-3" : "md:grid-cols-3")}>
      {rows.map((r) => (
        <li key={r.type} className={cx("flex min-w-0 items-start gap-3 rounded-md border bg-surface p-3.5", r.state === "none" ? "border-dashed border-edge" : "border-line")}>
          <IconTile name={DOC_ICON[r.type]} tone={r.state === "verified" ? "teal" : r.state === "flagged" ? "warn" : "accent"} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{L.doc(r.type)}</p>
            <div className="mt-1">
              <DocStateBadge state={r.state} />
            </div>
            {r.total ? <p className="mt-1 text-sm text-muted">{t("citizen.doc.fields", { verified: r.verified, total: r.total })}</p> : null}
            {!compact && r.state === "none" ? (
              <Link to={`/citizen/upload${query}`} className="link-action mt-1.5 text-sm">
                {t("citizen.doc.uploadThis")}
                <span className="sr-only">: {L.doc(r.type)}</span>
                <Icon name="chevron" className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

// --- Shell: header band, side navigation, profile ---------------------------------------

function CitizenShell({
  titleKey,
  crumb,
  leadKey,
  icon,
  children,
}: {
  titleKey: string;
  crumb: boolean;
  leadKey: string;
  icon: IconName;
  children: (profileId: string) => ReactNode;
}) {
  const { t } = useI18n();
  const [profileId, choose, query] = useProfileParam();
  const title = t(titleKey);
  usePageTitle(crumb ? `${title} · ${t("citizen.title")}` : title);
  const crumbs = crumb ? [{ label: t("citizen.title"), to: `/citizen${query}` }, { label: title }] : [{ label: t("citizen.title") }];

  return (
    <>
      <PageHeader crumbs={crumbs} title={title} icon={icon}>
        {t(leadKey)}
      </PageHeader>
      <div className="wrap grid gap-6 py-6 sm:py-8 lg:grid-cols-[15.5rem_1fr] lg:gap-8">
        <div className="space-y-4 self-start lg:sticky lg:top-14">
          <nav aria-label={t("citizen.nav")} className="card overflow-hidden">
            <p className="border-b border-line bg-canvas px-4 py-2.5 text-sm font-bold tracking-wide text-muted uppercase">{t("citizen.nav")}</p>
            <ul className="grid grid-cols-2 gap-px bg-line lg:grid-cols-1">
              {[{ path: "/citizen", key: "citizen.overview", icon: "people" as IconName }, ...TASKS].map((task) => (
                <li key={task.path} className="bg-surface">
                  <NavLink
                    to={`${task.path}${query}`}
                    end
                    className={({ isActive }) =>
                      cx(
                        "flex h-full items-center gap-2.5 border-l-4 px-3 py-3 text-[0.95rem] no-underline sm:px-4",
                        isActive ? "border-accent bg-accent-soft font-bold text-accent-strong" : "border-transparent font-semibold text-ink hover:bg-band hover:text-ink",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className={isActive ? "text-accent" : "text-muted"}>
                          <Icon name={task.icon} />
                        </span>
                        <span className="min-w-0">{t(task.key)}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <aside className="hidden rounded-md border border-line bg-canvas p-4 text-sm lg:block" aria-labelledby="citizen-help">
            <p id="citizen-help" className="flex items-center gap-2 font-bold text-ink">
              <Icon name="help" className="h-4 w-4 text-teal" />
              {t("citizen.helpTitle")}
            </p>
            <p className="mt-1 text-muted">
              <T k="citizen.helpBody" links={{ help: "/help" }} />
            </p>
          </aside>
        </div>
        <div className="min-w-0 space-y-6">
          <ProfilePicker profileId={profileId} onChoose={choose} compact={crumb} />
          {profileId || !crumb ? (
            children(profileId)
          ) : (
            <Alert tone="info" title={t("citizen.chooseTitle")}>
              {t("citizen.chooseBody")}
            </Alert>
          )}
        </div>
      </div>
    </>
  );
}

function ProfilePicker({ profileId, onChoose, compact }: { profileId: string; onChoose: (id: string) => void; compact: boolean }) {
  const L = useLabels();
  const { t } = L;
  const profiles = useAsync(() => api.profiles(), []);
  const applicants = useApplicants();
  const [newId, setNewId] = useState("");
  const [newError, setNewError] = useState(false);
  const [changing, setChanging] = useState(false);
  const ids = { select: useId(), fresh: useId(), chooser: useId() };

  useEffect(() => setChanging(false), [profileId]);

  const startNew = (e: FormEvent) => {
    e.preventDefault();
    const id = newId.trim();
    if (!PROFILE_ID.test(id)) {
      setNewError(true);
      return;
    }
    setNewError(false);
    onChoose(id);
  };

  const known = profiles.data ?? [];
  const isNew = profileId && profiles.data && !known.some((p) => p.profile_id === profileId);
  const selected = known.find((p) => p.profile_id === profileId);
  const example = known.find((p) => p.profile_id === "seed-below-marks");
  const demo = known.filter((p) => p.profile_id.startsWith("seed-"));
  const showChooser = !profileId || changing;
  const showCards = !compact || !profileId;

  return (
    <Panel
      title={t(compact || profileId ? "picker.title" : "picker.titleStep")}
      id="choose-profile"
      icon="person"
      aside={
        profileId ? (
          <button type="button" className="btn btn-quiet btn-sm" aria-expanded={changing} aria-controls={ids.chooser} onClick={() => setChanging((v) => !v)}>
            <Icon name={changing ? "cross" : "people"} />
            {t(changing ? "picker.keep" : "picker.change")}
          </button>
        ) : null
      }
    >
      <Loadable loading={profiles.loading && !profiles.data} error={profiles.error} label={t("picker.loading")}>
        {profileId ? (
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-on-navy" aria-hidden="true">
              {initials(applicants.person(profileId))}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-muted">{t("picker.current")}</p>
              <p className="text-xl font-bold break-words text-ink">{applicants.name(profileId)}</p>
              <p className="text-muted">
                {selected ? (
                  <>
                    {selected.label ? <>{t("picker.scenario", { scenario: L.scenario(selected.profile_id, selected.label) })} </> : null}
                    {selected.documents === 1 ? t("picker.documentsOne") : t("picker.documents", { n: selected.documents })}
                  </>
                ) : null}
              </p>
            </div>
          </div>
        ) : null}

        {isNew ? (
          <div className="mt-4">
            <Alert tone="info">
              <T k="picker.newAlert" vars={{ id: profileId }} />
            </Alert>
          </div>
        ) : null}

        {showChooser ? (
          <div id={ids.chooser} className={cx(profileId && "mt-5 border-t border-line pt-5")}>
            {showCards && demo.length ? (
              <section aria-labelledby={`${ids.chooser}-demo`} className="mb-6">
                <h3 id={`${ids.chooser}-demo`} className="font-bold text-ink">
                  {t("picker.demoApplicants")}
                </h3>
                <p className="text-sm text-muted">{t("picker.demoHint")}</p>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {demo.map((p) => {
                    const on = p.profile_id === profileId;
                    return (
                      <li key={p.profile_id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => onChoose(p.profile_id)}
                          className={cx(
                            "flex h-full w-full items-start gap-3 rounded-md border bg-surface p-3.5 text-left transition-colors hover:border-accent hover:bg-accent-soft",
                            on ? "border-2 border-accent bg-accent-soft" : "border-line",
                          )}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-bold text-accent" aria-hidden="true">
                            {initials(applicants.person(p.profile_id))}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-bold break-words text-ink">{applicants.person(p.profile_id)}</span>
                            {p.label ? <span className="block text-sm text-muted">{L.scenario(p.profile_id, p.label)}</span> : null}
                            <span className="mt-1 block text-xs font-semibold text-teal">
                              {p.documents === 1 ? t("picker.documentsOne") : t("picker.documents", { n: p.documents })}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor={ids.select} className="field-label">
                  {t("picker.profile")}
                  <Req />
                </label>
                <select id={ids.select} className="input" value={isNew ? "" : profileId} onChange={(e) => onChoose(e.target.value)}>
                  <option value="">{t("picker.select")}</option>
                  {known.map((p) => (
                    <option key={p.profile_id} value={p.profile_id}>
                      {applicants.name(p.profile_id)}
                    </option>
                  ))}
                </select>
                <span className="hint">
                  {example && !profileId ? <T k="picker.try" vars={{ name: applicants.person(example.profile_id) }} /> : t("picker.hintGeneric")}
                </span>
              </div>
              <form onSubmit={startNew} noValidate>
                <label htmlFor={ids.fresh} className="field-label">
                  {t("picker.newLabel")}
                </label>
                <div className="flex gap-2">
                  <input
                    id={ids.fresh}
                    className="input"
                    value={newId}
                    placeholder="demo-live"
                    autoComplete="off"
                    aria-invalid={newError ? true : undefined}
                    aria-describedby={`${ids.fresh}-hint`}
                    onChange={(e) => setNewId(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary shrink-0">
                    {t("picker.start")}
                  </button>
                </div>
                <span id={`${ids.fresh}-hint`} className={cx("hint", newError && "font-semibold text-bad")}>
                  {t(newError ? "picker.newError" : "picker.newHint")}
                </span>
              </form>
            </div>
          </div>
        ) : null}
      </Loadable>
    </Panel>
  );
}

// --- Hub ------------------------------------------------------------------------------

function useProfileData(profileId: string) {
  const profile = useAsync<Profile | null>(
    () =>
      api.profile(profileId).catch((exc) => {
        if (exc instanceof ApiError && exc.status === 404) return null;
        throw exc;
      }),
    [profileId],
  );
  const applications = useAsync<ProfileApplication[]>(
    () =>
      api.profileApplications(profileId).catch((exc) => {
        if (exc instanceof ApiError && exc.status === 404) return [];
        throw exc;
      }),
    [profileId],
  );
  return { profile, applications };
}

export function CitizenHub() {
  const { t } = useI18n();
  const [profileId, , query] = useProfileParam();
  return (
    <CitizenShell titleKey="citizen.title" crumb={false} leadKey="citizen.lead" icon="people">
      {() => (
        <>
          {profileId ? <Dashboard key={profileId} profileId={profileId} query={query} /> : null}
          <section aria-labelledby="choose-service">
            <h2 id="choose-service" className="text-xl font-bold text-heading">
              {t(profileId ? "citizen.services" : "citizen.step2")}
            </h2>
            <ul className="mt-3 grid gap-4 md:grid-cols-3">
              {TASKS.map((task) => (
                <li key={task.path} className="card group relative flex flex-col p-5 hover:shadow-[var(--shadow-raised)]">
                  <IconTile name={task.icon} />
                  <h3 className="mt-3 text-lg font-bold">
                    <NavLink to={`${task.path}${query}`} className="text-ink no-underline after:absolute after:inset-0 after:content-[''] hover:text-accent hover:underline">
                      {t(task.key)}
                    </NavLink>
                  </h3>
                  <p className="mt-1 flex-1 text-muted">{t(`${task.key}.body`)}</p>
                  <span className="mt-3 text-accent" aria-hidden="true">
                    <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </CitizenShell>
  );
}

function Dashboard({ profileId, query }: { profileId: string; query: string }) {
  const { t } = useI18n();
  const { profile, applications } = useProfileData(profileId);
  const states = documentStates(profile.data);
  const onFile = states.filter((s) => s.state !== "none").length;
  const flagged = states.some((s) => s.state === "flagged");
  const apps = applications.data ?? [];
  const waiting = apps.filter((a) => a.awaiting_officer_decision).length;

  let next: { key: string; to: string; icon: IconName; vars?: Record<string, number> };
  if (onFile === 0) next = { key: "upload", to: "/citizen/upload", icon: "upload" };
  else if (!apps.length) next = { key: flagged ? "review" : "apply", to: "/citizen/apply", icon: "docCheck" };
  else if (waiting) next = { key: "waiting", to: "/citizen/track", icon: "clock", vars: { n: waiting } };
  else next = { key: "track", to: "/citizen/track", icon: "clock", vars: { n: apps.length } };

  return (
    <Panel title={t("citizen.progress")} id="progress" icon="shieldCheck">
      <Loadable loading={(profile.loading && !profile.data) || (applications.loading && !applications.data)} error={profile.error ?? applications.error}>
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: t("citizen.stat.documents"), value: t("citizen.stat.ofThree", { n: onFile }) },
              { label: t("citizen.stat.verified"), value: states.filter((s) => s.state === "verified").length },
              { label: t("citizen.stat.applications"), value: apps.length },
              { label: t("citizen.stat.awaiting"), value: waiting, warn: waiting > 0 },
            ].map((s) => (
              <div key={s.label} className={cx("rounded-md border px-3.5 py-3", s.warn ? "border-warn-edge bg-warn-bg" : "border-line bg-canvas")}>
                <dt className="text-sm font-semibold text-muted">{s.label}</dt>
                <dd className="mt-0.5 text-2xl font-bold text-ink tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="mb-2 font-bold text-ink">{t("citizen.docs")}</h3>
            <DocChecklist profile={profile.data} query={query} />
          </div>
          <div className="flex flex-col gap-3 rounded-md border border-l-[5px] border-teal-edge bg-teal-soft p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-teal">
                <Icon name={next.icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold tracking-wide text-teal uppercase">{t("citizen.next")}</p>
                <p className="font-bold text-ink">{t(`citizen.next.${next.key}`)}</p>
                <p className="text-muted">{t(`citizen.next.${next.key}.body`, next.vars)}</p>
              </div>
            </div>
            <Link to={`${next.to}${query}`} className="btn btn-teal shrink-0">
              {t(`citizen.next.${next.key}.action`)}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </Loadable>
    </Panel>
  );
}

// --- Upload ---------------------------------------------------------------------------

export function CitizenUpload() {
  return (
    <CitizenShell titleKey="upload.title" crumb leadKey="upload.lead" icon="upload">
      {(profileId) => <UploadPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function UploadPage({ profileId }: { profileId: string }) {
  const { t } = useI18n();
  const { profile } = useProfileData(profileId);
  const [, , query] = useProfileParam();
  return (
    <>
      <UploadForm profileId={profileId} profile={profile.data} query={query} onUploaded={() => void profile.reload()} />
      <Panel title={t("upload.docsOnFile")} id="documents" icon="docCheck">
        <Loadable loading={profile.loading && !profile.data} error={profile.error} label={t("upload.loadingDocs")}>
          <div className="space-y-6">
            <DocChecklist profile={profile.data} query={query} compact />
            <CheckedMeans />
            <DocumentsOnFile profile={profile.data} />
          </div>
        </Loadable>
      </Panel>
    </>
  );
}

function DocumentsOnFile({ profile }: { profile: Profile | null }) {
  const L = useLabels();
  const { t } = L;
  if (!profile || !profile.documents.length) return <EmptyState icon="doc" title={t("upload.noDocsTitle")}>{t("upload.noDocs")}</EmptyState>;
  return (
    <div className="space-y-5">
      {profile.documents.map((doc) => {
        const state = documentStates({ ...profile, documents: [doc] }).find((s) => s.type === doc.document_type)?.state ?? "uploaded";
        return (
          <article key={doc.document_id} aria-labelledby={`doc-${doc.document_id}`} className="rounded-md border border-line">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="text-accent">
                  <Icon name={DOC_ICON[doc.document_type] ?? "doc"} className="h-5 w-5" />
                </span>
                <h3 id={`doc-${doc.document_id}`} className="min-w-0 text-lg font-bold break-words">
                  {L.doc(doc.document_type)}
                  {doc.filename ? <span className="ml-2 text-sm font-normal break-all text-muted">{doc.filename}</span> : null}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <DocStateBadge state={state} />
                <SourceBadge fact={{ source: doc.source, extraction_source: doc.extraction.source, extraction_model: doc.extraction.model }} />
              </div>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                {doc.image_url ? <DocImage url={doc.image_url} profileId={profile.profile_id} doc={L.doc(doc.document_type)} /> : null}
                <div className="min-w-0 flex-1 space-y-2">
                  <QualityLine quality={doc.image_quality} />
                  <p className="flex items-start gap-1.5 text-sm text-muted">
                    <Icon name="info" className="mt-0.5 h-3.5 w-3.5" />
                    <span>{t("issuer.status")}</span>
                  </p>
                </div>
              </div>
              {doc.extraction.error ? (
                <Alert tone="error">
                  {t("upload.extractionError")} <span lang="en">{doc.extraction.error}</span>
                </Alert>
              ) : null}
              <FactsTable facts={doc.facts} caption={t("upload.docCaption", { doc: L.doc(doc.document_type) })} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** The kept original image, fetched with this browser's profile token, as a small preview. */
function DocImage({ url, profileId, doc }: { url: string; profileId: string; doc: string }) {
  const { t } = useI18n();
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let objectUrl: string | null = null;
    let live = true;
    api.image(url, profileId).then(
      (u) => {
        objectUrl = u;
        if (live) setSrc(u);
        else URL.revokeObjectURL(u);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, profileId]);
  if (failed) return null;
  return (
    <figure className="w-full shrink-0 md:w-48">
      {src ? (
        <a href={src} target="_blank" rel="noopener" aria-label={t("upload.originalOpen")}>
          <img src={src} alt={t("upload.originalAlt", { doc })} className="max-h-48 w-full rounded border border-line bg-surface object-contain" />
        </a>
      ) : (
        <div className="h-32 animate-pulse rounded border border-line bg-band" aria-hidden="true" />
      )}
      <figcaption className="mt-1 text-xs text-muted">{t("upload.original")}</figcaption>
    </figure>
  );
}

/** Says plainly what a "checked" field means, and what it does not. */
function CheckedMeans() {
  const { t } = useI18n();
  return (
    <div className="flex gap-3 rounded-md border border-info-edge bg-info-bg p-4 text-sm text-ink">
      <Icon name="info" className="mt-0.5 h-5 w-5 text-info" />
      <div>
        <p className="font-bold">{t("issuer.title")}</p>
        <p className="mt-1">{t("issuer.body")}</p>
      </div>
    </div>
  );
}

/** A client-side problem with the chosen file, as a language-file key and values. */
type FileProblem = { key: string; vars?: Record<string, string | number> };

function clientCheck(file: File): FileProblem | null {
  const name = file.name.toLowerCase();
  const typeOk = ["image/png", "image/jpeg"].includes(file.type) || /\.(png|jpe?g)$/.test(name);
  if (!typeOk) return { key: "upload.err.type" };
  if (file.size > MAX_MB * 1024 * 1024) return { key: "upload.err.size", vars: { mb: MAX_MB } };
  if (file.size === 0) return { key: "upload.err.empty" };
  return null;
}

function StepLabel({ n, children, id, as = "span" }: { n: number; children: ReactNode; id?: string; as?: "span" | "legend" }) {
  const Tag = as;
  return (
    <Tag id={id} className="field-label flex items-center gap-2.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-on-navy" aria-hidden="true">
        {n}
      </span>
      <span>{children}</span>
    </Tag>
  );
}

function UploadForm({ profileId, profile, query, onUploaded }: { profileId: string; profile: Profile | null; query: string; onUploaded: () => void }) {
  const L = useLabels();
  const { t } = L;
  const { status } = useSystem();
  const samples = useAsync<DemoDocument[]>(() => api.demoDocuments(), []);
  const applicants = useApplicants();
  const [docType, setDocType] = useState<string>("marksheet");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<FileProblem | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsPin, setNeedsPin] = useState(false);
  const [pin, setPin] = useState(demoPin.get());
  const [result, setResult] = useState<UploadResult | null>(null);
  const [sample, setSample] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const ids = { input: useId(), sample: useId(), pin: useId(), help: useId() };
  const states = documentStates(profile);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f: File | null) => {
    setResult(null);
    setError(null);
    if (!f) {
      setFile(null);
      setFileError(null);
      return;
    }
    const problem = clientCheck(f);
    setFileError(problem);
    setFile(problem ? null : f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    setSample("");
    pick(e.dataTransfer.files?.[0] ?? null);
  };

  const chooseSample = async (id: string) => {
    setSample(id);
    if (!id) return pick(null);
    const doc = samples.data?.find((d) => d.id === id);
    if (!doc) return;
    try {
      const response = await fetch(doc.url);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      setDocType(doc.document_type);
      pick(new File([blob], doc.filename, { type: blob.type || "image/png" }));
    } catch {
      setFileError({ key: "upload.sampleFailed" });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setFileError({ key: "upload.chooseFirst" });
      return;
    }
    if (pin !== demoPin.get()) demoPin.set(pin.trim());
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const uploaded = await api.upload(profileId, docType, file);
      setResult(uploaded);
      setNeedsPin(false);
      onUploaded();
      applicants.refresh(); // a new profile, or a name read from this document
    } catch (exc) {
      setError(errorText(exc));
      if (exc instanceof ApiError && exc.status === 403) setNeedsPin(true);
    } finally {
      setBusy(false);
    }
  };

  const startAnother = () => {
    setResult(null);
    setSample("");
    pick(null);
    formRef.current?.scrollIntoView();
    formRef.current?.querySelector<HTMLInputElement>("input[type=radio]:checked")?.focus();
  };

  const showPin = needsPin || (status?.own_uploads_need_pin && !!pin);
  const sampleOwner = (folder: string) =>
    applicants.byId.has(folder) ? applicants.person(folder) : t(folder === "prompt-injection" ? "upload.sampleOwner.injection" : "upload.sampleOwner.other");

  return (
    <Panel title={t("upload.panel")} id="upload" icon="upload">
      <div className="grid gap-8 xl:grid-cols-[1fr_17rem]">
        <form ref={formRef} onSubmit={submit} className="min-w-0 space-y-6" noValidate>
          <RequiredNote />
          <fieldset>
            <StepLabel n={1} as="legend">
              {t("upload.docType")}
              <Req />
            </StepLabel>
            <div className="grid gap-2 sm:grid-cols-3">
              {DOCUMENT_TYPES.map((type) => {
                const s = states.find((x) => x.type === type)!;
                return (
                  <label key={type} className={cx("choice items-start py-3", docType === type && "choice-on")}>
                    <input
                      type="radio"
                      name="document_type"
                      value={type}
                      checked={docType === type}
                      onChange={() => setDocType(type)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <Icon name={DOC_ICON[type]} className="h-4 w-4 text-accent" />
                        {L.doc(type)}
                      </span>
                      <span className="mt-1 block">
                        <DocStateBadge state={s.state} />
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <StepLabel n={2} id={`${ids.input}-label`}>
              {t("upload.image")}
              <Req />
            </StepLabel>
            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cx(
                  "flex min-h-[13rem] flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus",
                  dragging ? "border-accent bg-accent-soft" : fileError ? "border-bad-edge bg-bad-bg" : file ? "border-ok-edge bg-ok-bg" : "border-edge bg-canvas",
                )}
              >
                {preview && file ? (
                  <img src={preview} alt={t("upload.preview", { name: file.name })} className="max-h-36 max-w-full rounded border border-line bg-surface" />
                ) : (
                  <IconTile name="upload" size="lg" />
                )}
                <p className="font-semibold break-all">{file ? file.name : t("upload.dropHere")}</p>
                <p className="text-sm text-muted" id={ids.help}>
                  {file ? t("upload.ready", { kb: (file.size / 1024).toFixed(0) }) : t("upload.limits", { mb: MAX_MB })}
                </p>
                <input
                  ref={inputRef}
                  id={ids.input}
                  type="file"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  className="sr-only"
                  aria-labelledby={`${ids.input}-label`}
                  aria-describedby={ids.help}
                  onChange={(e) => {
                    setSample("");
                    pick(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
                <button type="button" className="btn btn-secondary mt-1" onClick={() => inputRef.current?.click()}>
                  <Icon name="doc" />
                  {t(file ? "upload.chooseOther" : "upload.choose")}
                </button>
              </div>

              <div className="rounded-md border border-teal-edge bg-teal-soft p-4">
                <p className="flex items-center gap-2 font-bold text-ink">
                  <Icon name="image" className="h-5 w-5 text-teal" />
                  {t("upload.sampleBox")}
                </p>
                <p className="mt-1 text-sm text-muted">{t("upload.sampleBoxBody")}</p>
                <label htmlFor={ids.sample} className="field-label mt-3 text-sm">
                  {t("upload.sample")}
                </label>
                <select id={ids.sample} className="input" value={sample} onChange={(e) => void chooseSample(e.target.value)} disabled={!samples.data}>
                  <option value="">{t(samples.data ? "upload.sampleChoose" : "upload.sampleLoading")}</option>
                  {samples.data?.map((d) => (
                    <option key={d.id} value={d.id}>
                      {L.doc(d.document_type)} · {sampleOwner(d.case)} · {t(d.cached ? "upload.cached" : "upload.notCached")}
                    </option>
                  ))}
                </select>
                <span className="hint">
                  <T k="upload.sampleHint" />
                </span>
              </div>
            </div>
            {fileError ? (
              <p className="mt-2 flex items-center gap-1.5 font-semibold text-bad" role="alert">
                <Icon name="cross" />
                {t(fileError.key, fileError.vars)}
              </p>
            ) : null}
          </div>

          {showPin ? (
            <div>
              <label htmlFor={ids.pin} className="field-label">
                {t("upload.pin")}
              </label>
              <input id={ids.pin} type="password" className="input max-w-xs" value={pin} autoComplete="off" onChange={(e) => setPin(e.target.value)} />
            </div>
          ) : null}

          {status?.own_uploads_need_pin && !showPin ? (
            <p className="text-muted">
              {t("upload.publicOnly")}{" "}
              <button type="button" className="font-semibold text-accent underline" onClick={() => setNeedsPin(true)}>
                {t("upload.havePin")}
              </button>
            </p>
          ) : null}

          <div className="border-t border-line pt-5">
            <StepLabel n={3}>{t("upload.step3")}</StepLabel>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="btn btn-primary px-6" disabled={busy}>
                <Icon name={busy ? "clock" : "upload"} />
                {t(busy ? "upload.busy" : "upload.submit")}
              </button>
              {!busy && file ? <span className="text-sm text-muted">{t("upload.submitHint", { doc: L.doc(docType) })}</span> : null}
            </div>
          </div>

          {busy ? (
            <div className="rounded-md border border-info-edge bg-info-bg p-4" role="status" aria-live="polite">
              <p className="font-bold text-ink">{t("upload.working")}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                <div className="h-full w-1/3 animate-[progress_1.4s_ease-in-out_infinite] rounded-full bg-accent" />
              </div>
              <ul className="mt-3 space-y-1 text-sm text-ink">
                {[1, 2, 3].map((n) => (
                  <li key={n} className="flex items-center gap-2">
                    <Icon name="chevron" className="h-3.5 w-3.5 text-info" />
                    {t(`upload.stage.${n}`)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-muted">{t("upload.busyHint")}</p>
            </div>
          ) : null}
          {error ? (
            <Alert tone="error" title={t("upload.refused")}>
              <ErrorText text={error} />
            </Alert>
          ) : null}
        </form>

        <aside className="space-y-4 self-start text-sm" aria-labelledby="upload-next">
          <div className="rounded-md border border-line bg-canvas p-4">
            <h3 id="upload-next" className="font-bold text-ink">
              {t("upload.next.title")}
            </h3>
            <ol className="mt-2 space-y-2.5">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent" aria-hidden="true">
                    {n}
                  </span>
                  <span className="text-ink">{t(`upload.next.${n}`)}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-md border border-line p-4">
            <h3 className="font-bold text-ink">{t("upload.accepted")}</h3>
            <ul className="mt-2 space-y-1.5">
              <li className="flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-ok" />
                {t("upload.limits", { mb: MAX_MB })}
              </li>
              <li className="flex items-center gap-2">
                <Icon name="cross" className="h-4 w-4 text-bad" />
                {t("upload.accepted.not")}
              </li>
              <li className="flex items-center gap-2">
                <Icon name="alert" className="h-4 w-4 text-warn" />
                {t("upload.accepted.synthetic")}
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {result ? <UploadOutcome result={result} query={query} onAnother={startAnother} /> : null}
    </Panel>
  );
}

function UploadOutcome({ result, query, onAnother }: { result: UploadResult; query: string; onAnother: () => void }) {
  const L = useLabels();
  const { t } = L;
  const ext = result.extraction;
  const sourceSentence =
    ext.extraction_source === "live"
      ? t("outcome.live", { model: ext.model })
      : ext.extraction_source === "cache"
        ? t("outcome.cache", { model: ext.model })
        : t("outcome.source", { source: ext.extraction_source });
  const verified = result.facts.filter((f) => f.verification_status === "verified").length;
  const flagged = result.facts.filter((f) => f.verification_status === "flagged").length;
  const unreadable = result.facts.filter((f) => f.value === null || f.value === undefined || f.value === "").length;
  return (
    <div className="mt-8 space-y-4 border-t-2 border-line pt-6" aria-live="polite">
      <h3 className="text-xl font-bold text-heading">{t("outcome.title", { doc: L.doc(result.document_type), file: result.filename ?? "" })}</h3>
      {result.profile_token ? (
        <Alert tone="info" title={t("upload.privateTitle")}>
          {t("upload.privateNote")}
        </Alert>
      ) : null}
      {result.status === "verified" ? (
        <Alert tone="success">{t("outcome.verified")}</Alert>
      ) : result.status === "flagged" ? (
        <Alert tone="warning">{t("outcome.flagged")}</Alert>
      ) : (
        <Alert tone="error">{t("outcome.failed")}</Alert>
      )}
      <ul className="flex flex-wrap gap-2" aria-label={t("outcome.summary")}>
        <li>
          <Badge tone="ok" icon="check">
            {t("outcome.count.verified", { n: verified })}
          </Badge>
        </li>
        <li>
          <Badge tone={flagged ? "warn" : "plain"} icon="alert">
            {t("outcome.count.flagged", { n: flagged })}
          </Badge>
        </li>
        <li>
          <Badge tone={unreadable ? "bad" : "plain"} icon="eye">
            {t("outcome.count.unreadable", { n: unreadable })}
          </Badge>
        </li>
      </ul>
      <div className="muted-box space-y-1.5">
        <QualityLine quality={result.image_quality} />
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">{t("outcome.extraction")}</span>
          <SourceBadge fact={{ source: "upload", extraction_source: ext.extraction_source, extraction_model: ext.model }} />
          <span className="text-muted">
            {ext.attempts === 1 ? t("outcome.callsOne", { provider: ext.provider }) : t("outcome.calls", { provider: ext.provider, n: ext.attempts })} · {sourceSentence}
          </span>
        </p>
      </div>
      {ext.error ? (
        <Alert tone="error">
          {t("upload.extractionError")} <span lang="en">{ext.error}</span>
        </Alert>
      ) : null}
      <FactsTable facts={result.facts} caption={t("outcome.caption")} />
      {result.other_facts_changed.map((c) => (
        <Alert key={c.fact_id} tone="info">
          {t("outcome.changed", {
            field: L.field(c.field),
            status: L.factStatus(c.to),
            reasons: c.reasons.map((r) => L.msg(r).text).join("; ") || t("outcome.checksPassed"),
          })}
        </Alert>
      ))}
      <div className="flex flex-wrap gap-3 pt-1">
        <Link to={`/citizen/apply${query}`} className="btn btn-primary">
          {t("outcome.toApply")}
          <Icon name="arrow" />
        </Link>
        <button type="button" className="btn btn-quiet" onClick={onAnother}>
          <Icon name="upload" />
          {t("outcome.another")}
        </button>
      </div>
    </div>
  );
}

// --- Apply ----------------------------------------------------------------------------

export function CitizenApply() {
  return (
    <CitizenShell titleKey="apply.title" crumb leadKey="apply.lead" icon="docCheck">
      {(profileId) => <ApplyPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function SchemeAction({ scheme, app, busy, onApply }: { scheme: Scheme; app: ProfileApplication | undefined; busy: string | null; onApply: (id: string) => void }) {
  const L = useLabels();
  const { t } = L;
  const locked = app?.awaiting_officer_decision || app?.decided_by_officer;
  const name = L.schemeName(scheme.id, scheme.name);
  return (
    <div>
      <button
        type="button"
        className={cx("btn w-full", app ? "btn-secondary" : "btn-primary")}
        disabled={busy !== null || !!locked}
        onClick={() => onApply(scheme.id)}
        aria-label={t(app ? "apply.applyAgainFor" : "apply.applyFor", { scheme: name })}
      >
        {busy === scheme.id ? t("apply.applying") : t(app ? "apply.again" : "apply.apply")}
      </button>
      {locked ? (
        <span className="hint flex items-start gap-1.5">
          <Icon name="lock" className="mt-0.5 h-3.5 w-3.5" />
          {t(app?.awaiting_officer_decision ? "apply.lockedReview" : "apply.lockedDecided")}
        </span>
      ) : null}
    </div>
  );
}

/** A rule as a short "field: at least value" line (the full sentence is in the result table). */
function ruleLine(L: Labels, rule: SchemeRule): string {
  const field = L.field(rule.field);
  const value = Array.isArray(rule.value) ? rule.value.map((v) => L.value(rule.field, v)).join(", ") : L.value(rule.field, rule.value);
  const known = ["gte", "lte", "eq", "in", "exists"];
  return L.t(known.includes(rule.op) ? `apply.op.${rule.op}` : "apply.op.other", { field, value, op: rule.op });
}

function SchemeCard({ scheme, app, busy, onApply }: { scheme: Scheme; app: ProfileApplication | undefined; busy: string | null; onApply: (id: string) => void }) {
  const L = useLabels();
  const { t } = L;
  const headingId = `scheme-${scheme.id}`;
  const accent = !app ? "border-t-accent" : app.decision.verdict === "approve" ? "border-t-ok-edge" : app.decision.verdict === "reject" ? "border-t-bad-edge" : "border-t-warn-edge";
  return (
    <li className={cx("card flex flex-col border-t-4", accent)}>
      <div className="flex-1 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 id={headingId} className="text-lg font-bold text-ink">
            {L.schemeName(scheme.id, scheme.name)}
          </h3>
          <span className="tag border-line bg-band text-xs font-semibold text-muted">{t("decision.ruleset", { version: scheme.ruleset_version })}</span>
        </div>
        <p className="mt-1.5 text-muted">{L.schemeDescription(scheme.id, scheme.description)}</p>
        <div className="mt-4">
          <p className="text-sm font-bold text-ink">{t("apply.checks")}</p>
          <ul className="mt-1.5 space-y-1 text-sm">
            {scheme.rules.map((r) => (
              <li key={r.id} className="flex items-start gap-2">
                <Icon name="check" className="mt-0.5 h-3.5 w-3.5 text-teal" />
                <span>{ruleLine(L, r)}</span>
              </li>
            ))}
            {scheme.required_fields.length ? (
              <li className="flex items-start gap-2">
                <Icon name="shieldCheck" className="mt-0.5 h-3.5 w-3.5 text-teal" />
                <span>{t("apply.identity", { fields: scheme.required_fields.map((f) => L.field(f)).join(", ") })}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="space-y-3 border-t border-line bg-canvas p-4">
        <div>
          <p className="text-sm font-semibold text-muted">{t("apply.col.status")}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {app ? (
              <>
                <VerdictBadge verdict={app.decision.verdict} />
                <AppStatusBadge status={app.status} />
              </>
            ) : (
              <span className="text-ink">{t("apply.notApplied")}</span>
            )}
          </div>
        </div>
        <SchemeAction scheme={scheme} app={app} busy={busy} onApply={onApply} />
      </div>
    </li>
  );
}

function NextStep({ verdict, query }: { verdict: Verdict; query: string }) {
  const { t } = useI18n();
  const tone = verdict === "approve" ? "border-ok-edge" : verdict === "reject" ? "border-bad-edge" : "border-warn-edge";
  return (
    <div className={cx("rounded-md border border-l-[5px] bg-canvas p-4", tone)}>
      <p className="font-bold text-ink">{t("apply.next.title")}</p>
      <p className="mt-1">
        <T k={`apply.next.${verdict}`} links={{ track: `/citizen/track${query}` }} />
      </p>
    </div>
  );
}

function ApplyPage({ profileId }: { profileId: string }) {
  const L = useLabels();
  const { t } = L;
  const { profile, applications } = useProfileData(profileId);
  const [, , query] = useProfileParam();
  const schemes = useAsync<Scheme[]>(() => api.schemes(), []);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);

  const apply = async (schemeId: string) => {
    setBusy(schemeId);
    setError(null);
    try {
      const decision = await api.apply(profileId, schemeId);
      setDecisions((prev) => [decision, ...prev]);
      void applications.reload();
    } catch (exc) {
      setError(errorText(exc));
    } finally {
      setBusy(null);
    }
  };

  const byScheme = new Map((applications.data ?? []).map((a) => [a.scheme_id, a]));
  const [latest, ...earlier] = decisions;

  // Move focus (and the view) to the new result once it is on the page.
  useEffect(() => {
    if (latest) resultRef.current?.focus();
  }, [latest?.decision_id]);
  const hasDocuments = !!profile.data?.documents.length;

  return (
    <>
      {latest ? (
        <section ref={resultRef} tabIndex={-1} className="panel scroll-mt-16 outline-none" aria-labelledby="result-heading" aria-live="polite">
          <div className="panel-head flex items-center gap-3">
            <IconTile name="scale" size="sm" />
            <h2 id="result-heading" className="text-lg font-bold text-heading sm:text-xl">
              {t("apply.result", { scheme: L.schemeName(latest.scheme_id, latest.scheme_name) })}
            </h2>
          </div>
          <div className="panel-body space-y-5">
            <DecisionCard decision={latest} />
            <PossibleSchemes schemes={latest.possible_schemes} onApply={(id) => void apply(id)} busy={busy} />
            <NextStep verdict={latest.verdict} query={query} />
            {earlier.length ? (
              <div className="border-t border-line pt-4">
                <h3 className="font-bold">{t("apply.earlier")}</h3>
                <ul className="mt-2 space-y-1.5">
                  {earlier.map((d) => (
                    <li key={d.decision_id} className="flex flex-wrap items-center gap-2">
                      <span>{L.schemeName(d.scheme_id, d.scheme_name)}:</span>
                      <VerdictBadge verdict={d.verdict} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <Panel title={t("apply.panel")} id="apply" icon="docCheck" description={t("apply.panelHint")}>
        <div className="space-y-5">
          <Loadable loading={profile.loading && !profile.data} error={profile.error} label={t("upload.loadingDocs")}>
            {hasDocuments ? (
              <div className="rounded-md border border-teal-edge bg-teal-soft p-4">
                <p className="flex items-center gap-2 font-bold text-ink">
                  <Icon name="repeat" className="h-5 w-5 text-teal" />
                  {t("apply.reuseTitle")}
                </p>
                <p className="mt-1 text-sm text-muted">{t("apply.reuseBody")}</p>
                <p className="mt-1 text-sm text-muted">{t("issuer.short")}</p>
                <div className="mt-3">
                  <DocChecklist profile={profile.data} query={query} compact />
                </div>
              </div>
            ) : (
              <Alert tone="warning">
                {t("apply.noDocs")}{" "}
                <Link to={`/citizen/upload${query}`} className="font-semibold">
                  {t("citizen.next.upload.action")}
                </Link>
              </Alert>
            )}
          </Loadable>
          <Loadable loading={schemes.loading && !schemes.data} error={schemes.error} label={t("apply.loading")}>
            <ul className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3" aria-label={t("apply.caption")}>
              {(schemes.data ?? []).map((s) => (
                <SchemeCard key={s.id} scheme={s} app={byScheme.get(s.id)} busy={busy} onApply={(id) => void apply(id)} />
              ))}
            </ul>
          </Loadable>
          {error ? (
            <Alert tone="error" title={t("apply.failed")}>
              <ErrorText text={error} />
            </Alert>
          ) : null}
        </div>
      </Panel>
    </>
  );
}

// --- Track ----------------------------------------------------------------------------

export function CitizenTrack() {
  return (
    <CitizenShell titleKey="track.title" crumb leadKey="track.lead" icon="clock">
      {(profileId) => <TrackPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function TrackPage({ profileId }: { profileId: string }) {
  const L = useLabels();
  const { t } = L;
  const { applications } = useProfileData(profileId);
  const [, , query] = useProfileParam();
  return (
    <Panel
      title={t("track.panel")}
      id="track"
      icon="list"
      aside={
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => void applications.reload()}>
          <Icon name="refresh" />
          {t("ui.refresh")}
        </button>
      }
    >
      <Loadable loading={applications.loading && !applications.data} error={applications.error} label={t("track.loading")}>
        {!applications.data?.length ? (
          <EmptyState
            icon="docCheck"
            title={t("track.noneTitle")}
            action={
              <Link to={`/citizen/apply${query}`} className="btn btn-primary">
                {t("citizen.next.apply.action")}
              </Link>
            }
          >
            <T k="track.none" links={{ apply: `/citizen/apply${query}` }} />
          </EmptyState>
        ) : (
          <div className="space-y-6">
            <div className="table-wrap">
              <table className="data-table min-w-[36rem]">
                <caption className="sr-only">{t("track.caption")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("track.col.application")}</th>
                    <th scope="col">{t("track.col.status")}</th>
                    <th scope="col">{t("track.col.decision")}</th>
                    <th scope="col">{t("track.col.updated")}</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.data.map((a) => (
                    <tr key={a.application_id} className={cx(a.awaiting_officer_decision && "row-attention")}>
                      <th scope="row" className="min-w-[12rem]">
                        <span className="block text-sm font-normal text-muted tabular-nums">{t("track.appNo", { id: a.application_id })}</span>
                        <a href={`#application-${a.application_id}`} className="font-bold">
                          {L.schemeName(a.scheme_id, a.scheme_name)}
                        </a>
                      </th>
                      <td>
                        <AppStatusBadge status={a.status} />
                      </td>
                      <td>
                        <VerdictBadge verdict={a.decision.verdict} />
                      </td>
                      <td className="text-sm whitespace-nowrap text-muted">{L.time(a.decision.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {applications.data.map((a) => (
              <ApplicationRecord key={a.application_id} application={a} query={query} profileId={profileId} />
            ))}
          </div>
        )}
      </Loadable>
    </Panel>
  );
}

function ApplicationRecord({ application, query, profileId }: { application: ProfileApplication; query: string; profileId: string }) {
  const L = useLabels();
  const { t, lang } = L;
  const { person } = useApplicants();
  const [open, setOpen] = useState(false);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const a = application;
  const d = a.decision;
  const scheme = L.schemeName(a.scheme_id, a.scheme_name);

  useEffect(() => {
    if (!open || audit) return;
    api.audit(a.application_id, profileId).then(setAudit, (exc) => setError(errorText(exc)));
  }, [open, audit, a.application_id, profileId]);

  const officerStep = a.awaiting_officer_decision ? "current" : a.decided_by_officer ? "done" : "skipped";
  const steps = [
    { label: t("track.step.submitted"), state: "done" as const },
    { label: t("track.step.rules"), state: "done" as const },
    { label: t("track.step.officer"), state: officerStep as "current" | "done" | "skipped" },
    { label: t("track.step.decision"), state: a.awaiting_officer_decision ? ("todo" as const) : ("done" as const) },
  ];
  const need = a.awaiting_officer_decision ? "needs_human_review" : d.verdict;

  return (
    <article id={`application-${a.application_id}`} className="scroll-mt-16 rounded-md border border-line" aria-labelledby={`app-${a.application_id}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-canvas px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted tabular-nums">{t("track.appNo", { id: a.application_id })}</p>
          <h3 id={`app-${a.application_id}`} className="text-lg font-bold text-ink">
            {scheme}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <VerdictBadge verdict={d.verdict} />
          <AppStatusBadge status={a.status} />
        </div>
      </header>
      <div className="space-y-5 px-4 py-4 sm:px-5">
        <Steps steps={steps} label={t("track.progress", { id: a.application_id })} />

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-muted">{t("track.decidedBy")}</dt>
            <dd className="text-ink">{a.awaiting_officer_decision ? t("track.pendingOfficer") : L.actor(d.decided_by, person)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">{t("track.col.updated")}</dt>
            <dd className="text-ink">{L.time(d.created_at)}</dd>
          </div>
        </dl>

        {a.awaiting_officer_decision && d.review_reasons.length ? (
          <div className="rounded-md border border-l-[5px] border-warn-edge bg-warn-bg p-4">
            <p className="font-bold text-ink">{t("track.whyWaiting")}</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              {d.review_reasons.map((r, i) => (
                <li key={i}>
                  <Msg text={r.message} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded-md border border-line bg-canvas p-4">
          <p className="font-bold text-ink">{t("track.youNeed")}</p>
          <p className="mt-1">
            <T k={`track.need.${need}`} links={{ apply: `/citizen/apply${query}` }} />
          </p>
        </div>

        <details className="group rounded-md border border-line" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
          <summary className="flex cursor-pointer items-center gap-2 rounded-md px-4 py-3 font-semibold text-accent hover:bg-band">
            <Icon name="chevronDown" className="h-4 w-4 transition-transform group-open:rotate-180" />
            {t("track.record", { id: a.application_id, scheme })}
          </summary>
          <div className="space-y-5 border-t border-line px-4 py-4">
            <DecisionCard decision={d} headingLevel={4} />
            <div>
              <h4 className="mb-3 font-bold">{t("track.history")}</h4>
              {lang !== "en" ? <p className="mb-2 text-sm text-muted">{t("i18n.historyEnglish")}</p> : null}
              {error ? (
                <Alert tone="error">
                  <ErrorText text={error} />
                </Alert>
              ) : audit ? (
                <AuditTimeline events={audit.events} />
              ) : (
                <Spinner label={t("track.loadingHistory")} />
              )}
            </div>
          </div>
        </details>
      </div>
    </article>
  );
}
