import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { ApiError, api, demoPin } from "../api";
import { DOCUMENT_TYPES } from "../format";
import { Msg, T, useI18n } from "../i18n";
import { useLabels } from "../labels";
import type { Audit, Decision, DemoDocument, Profile, ProfileApplication, Scheme, UploadResult } from "../types";
import { useApplicants } from "../components/applicants";
import { usePageTitle } from "../components/Layout";
import { useSystem } from "../components/status";
import { AuditTimeline, DecisionCard, FactsTable, PossibleSchemes, QualityLine } from "../components/tables";
import {
  Alert,
  AppStatusBadge,
  Icon,
  Loadable,
  PageHeader,
  Panel,
  Req,
  RequiredNote,
  SourceBadge,
  Spinner,
  VerdictBadge,
  cx,
  errorText,
  useAsync,
  type IconName,
} from "../components/ui";

const PROFILE_ID = /^[A-Za-z0-9_-]{2,40}$/;
const MAX_MB = 3;

const TASKS: { path: string; key: string; icon: IconName }[] = [
  { path: "/citizen/upload", key: "citizen.task.upload", icon: "upload" },
  { path: "/citizen/apply", key: "citizen.task.apply", icon: "check" },
  { path: "/citizen/track", key: "citizen.task.track", icon: "clock" },
];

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

// --- Shell: header band, side navigation, profile ---------------------------------------

function CitizenShell({ titleKey, crumb, leadKey, children }: { titleKey: string; crumb: boolean; leadKey: string; children: (profileId: string) => ReactNode }) {
  const { t } = useI18n();
  const [profileId, choose, query] = useProfileParam();
  const title = t(titleKey);
  usePageTitle(crumb ? `${title} · ${t("citizen.title")}` : title);
  const crumbs = crumb ? [{ label: t("citizen.title"), to: `/citizen${query}` }, { label: title }] : [{ label: t("citizen.title") }];

  return (
    <>
      <PageHeader crumbs={crumbs} title={title}>
        {t(leadKey)}
      </PageHeader>
      <div className="wrap grid gap-6 py-6 lg:grid-cols-[15rem_1fr]">
        <nav aria-label={t("citizen.nav")} className="self-start border border-line">
          <p className="border-b border-line bg-band px-4 py-2 font-bold">{t("citizen.nav")}</p>
          <ul>
            {[{ path: "/citizen", key: "citizen.overview" }, ...TASKS].map((task) => (
              <li key={task.path} className="border-b border-line last:border-b-0">
                <NavLink
                  to={`${task.path}${query}`}
                  end
                  className={({ isActive }) =>
                    cx(
                      "block border-l-4 px-4 py-2.5 no-underline",
                      isActive ? "border-accent bg-accent-soft font-bold text-ink" : "border-transparent text-accent hover:bg-band",
                    )
                  }
                >
                  {t(task.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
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
  const ids = { select: useId(), fresh: useId() };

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

  return (
    <Panel title={t(compact ? "picker.title" : "picker.titleStep")} id="choose-profile">
      <Loadable loading={profiles.loading && !profiles.data} error={profiles.error} label={t("picker.loading")}>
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
              {selected ? (
                <>
                  {selected.label ? <>{t("picker.scenario", { scenario: L.scenario(selected.profile_id, selected.label) })} </> : null}
                  {selected.documents === 1 ? t("picker.documentsOne") : t("picker.documents", { n: selected.documents })}
                </>
              ) : example ? (
                <T k="picker.try" vars={{ name: applicants.person(example.profile_id) }} />
              ) : (
                t("picker.hintGeneric")
              )}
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
        {isNew ? (
          <div className="mt-4">
            <Alert tone="info">
              <T k="picker.newAlert" vars={{ id: profileId }} />
            </Alert>
          </div>
        ) : null}
      </Loadable>
    </Panel>
  );
}

// --- Hub ------------------------------------------------------------------------------

export function CitizenHub() {
  const { t } = useI18n();
  const [, , query] = useProfileParam();
  return (
    <CitizenShell titleKey="citizen.title" crumb={false} leadKey="citizen.lead">
      {() => (
        <Panel title={t("citizen.step2")} id="choose-service">
          <ul className="grid gap-4 md:grid-cols-3">
            {TASKS.map((task) => (
              <li key={task.path} className="border border-line border-t-4 border-t-accent p-4">
                <span className="text-accent">
                  <Icon name={task.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-2 text-lg font-bold">
                  <NavLink to={`${task.path}${query}`}>{t(task.key)}</NavLink>
                </h3>
                <p className="mt-1">{t(`${task.key}.body`)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </CitizenShell>
  );
}

// --- Upload ---------------------------------------------------------------------------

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

export function CitizenUpload() {
  return (
    <CitizenShell titleKey="upload.title" crumb leadKey="upload.lead">
      {(profileId) => <UploadPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function UploadPage({ profileId }: { profileId: string }) {
  const { t } = useI18n();
  const { profile } = useProfileData(profileId);
  return (
    <>
      <UploadForm profileId={profileId} onUploaded={() => void profile.reload()} />
      <Panel title={t("upload.docsOnFile")} id="documents">
        <Loadable loading={profile.loading && !profile.data} error={profile.error} label={t("upload.loadingDocs")}>
          <DocumentsOnFile profile={profile.data} />
        </Loadable>
      </Panel>
    </>
  );
}

function DocumentsOnFile({ profile }: { profile: Profile | null }) {
  const L = useLabels();
  const { t } = L;
  if (!profile || !profile.documents.length) return <p className="text-muted">{t("upload.noDocs")}</p>;
  return (
    <div className="space-y-6">
      {profile.documents.map((doc) => (
        <article key={doc.document_id} aria-labelledby={`doc-${doc.document_id}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-1">
            <h3 id={`doc-${doc.document_id}`} className="text-lg font-bold">
              {L.doc(doc.document_type)}
              {doc.filename ? <span className="ml-2 text-base font-normal text-muted">{doc.filename}</span> : null}
            </h3>
            <SourceBadge fact={{ source: doc.source, extraction_source: doc.extraction.source, extraction_model: doc.extraction.model }} />
          </div>
          <div className="mt-1">
            <QualityLine quality={doc.image_quality} />
          </div>
          {doc.extraction.error ? (
            <div className="mt-2">
              <Alert tone="error">
                {t("upload.extractionError")} <span lang="en">{doc.extraction.error}</span>
              </Alert>
            </div>
          ) : null}
          <div className="mt-3">
            <FactsTable facts={doc.facts} caption={t("upload.docCaption", { doc: L.doc(doc.document_type) })} />
          </div>
        </article>
      ))}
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

function UploadForm({ profileId, onUploaded }: { profileId: string; onUploaded: () => void }) {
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
  const ids = { input: useId(), sample: useId(), pin: useId(), help: useId() };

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

  const showPin = needsPin || (status?.own_uploads_need_pin && !!pin);
  const sampleOwner = (folder: string) =>
    applicants.byId.has(folder) ? applicants.person(folder) : t(folder === "prompt-injection" ? "upload.sampleOwner.injection" : "upload.sampleOwner.other");

  return (
    <Panel title={t("upload.panel")} id="upload">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <RequiredNote />
        <fieldset>
          <legend className="field-label">
            {t("upload.docType")}
            <Req />
          </legend>
          <div className="flex flex-wrap gap-2">
            {DOCUMENT_TYPES.map((type) => (
              <label
                key={type}
                className={cx(
                  "flex min-h-[44px] cursor-pointer items-center gap-2 border px-3 py-2 font-semibold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus",
                  docType === type ? "border-accent bg-accent-soft text-ink" : "border-edge bg-surface text-ink",
                )}
              >
                <input type="radio" name="document_type" value={type} checked={docType === type} onChange={() => setDocType(type)} className="h-4 w-4 accent-[var(--color-accent)]" />
                {L.doc(type)}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <span className="field-label" id={`${ids.input}-label`}>
            {t("upload.image")}
            <Req />
          </span>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cx(
              "flex flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-6 text-center focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus",
              dragging ? "border-accent bg-accent-soft" : "border-edge bg-band",
            )}
          >
            {preview && file ? (
              <img src={preview} alt={t("upload.preview", { name: file.name })} className="max-h-40 max-w-full border border-line bg-surface" />
            ) : (
              <span className="text-muted">
                <Icon name="doc" className="h-8 w-8" />
              </span>
            )}
            <p className="font-semibold">{file ? file.name : t("upload.dropHere")}</p>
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
            <button type="button" className="btn btn-quiet" onClick={() => inputRef.current?.click()}>
              {t(file ? "upload.chooseOther" : "upload.choose")}
            </button>
          </div>
          {fileError ? (
            <p className="mt-2 flex items-center gap-1.5 font-semibold text-bad" role="alert">
              <Icon name="cross" />
              {t(fileError.key, fileError.vars)}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={ids.sample} className="field-label">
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

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {t(busy ? "upload.busy" : "upload.submit")}
          </button>
          {busy ? <Spinner label={t("upload.busyHint")} /> : null}
        </div>
        {error ? (
          <Alert tone="error" title={t("upload.refused")}>
            <ErrorText text={error} />
          </Alert>
        ) : null}
      </form>

      {result ? <UploadOutcome result={result} /> : null}
    </Panel>
  );
}

function UploadOutcome({ result }: { result: UploadResult }) {
  const L = useLabels();
  const { t } = L;
  const ext = result.extraction;
  const sourceSentence =
    ext.extraction_source === "live"
      ? t("outcome.live", { model: ext.model })
      : ext.extraction_source === "cache"
        ? t("outcome.cache", { model: ext.model })
        : t("outcome.source", { source: ext.extraction_source });
  return (
    <div className="mt-6 space-y-4 border-t border-line pt-5" aria-live="polite">
      <h3 className="text-lg font-bold">{t("outcome.title", { doc: L.doc(result.document_type), file: result.filename ?? "" })}</h3>
      {result.status === "verified" ? (
        <Alert tone="success">{t("outcome.verified")}</Alert>
      ) : result.status === "flagged" ? (
        <Alert tone="warning">{t("outcome.flagged")}</Alert>
      ) : (
        <Alert tone="error">{t("outcome.failed")}</Alert>
      )}
      <QualityLine quality={result.image_quality} />
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{t("outcome.extraction")}</span>
        <SourceBadge fact={{ source: "upload", extraction_source: ext.extraction_source, extraction_model: ext.model }} />
        <span className="text-muted">
          {ext.attempts === 1 ? t("outcome.callsOne", { provider: ext.provider }) : t("outcome.calls", { provider: ext.provider, n: ext.attempts })} ·{" "}
          {sourceSentence}
        </span>
      </p>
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
    </div>
  );
}

// --- Apply ----------------------------------------------------------------------------

export function CitizenApply() {
  return (
    <CitizenShell titleKey="apply.title" crumb leadKey="apply.lead">
      {(profileId) => <ApplyPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function SchemeAction({ scheme, app, busy, onApply, block }: { scheme: Scheme; app: ProfileApplication | undefined; busy: string | null; onApply: (id: string) => void; block?: boolean }) {
  const L = useLabels();
  const { t } = L;
  const locked = app?.awaiting_officer_decision || app?.decided_by_officer;
  const name = L.schemeName(scheme.id, scheme.name);
  return (
    <>
      <button
        type="button"
        className={cx("btn btn-primary w-full", block && "mt-3")}
        disabled={busy !== null || !!locked}
        onClick={() => onApply(scheme.id)}
        aria-label={t(app ? "apply.applyAgainFor" : "apply.applyFor", { scheme: name })}
      >
        {busy === scheme.id ? t("apply.applying") : t(app ? "apply.again" : "apply.apply")}
      </button>
      {locked ? <span className="hint">{t(app?.awaiting_officer_decision ? "apply.lockedReview" : "apply.lockedDecided")}</span> : null}
    </>
  );
}

function ApplyPage({ profileId }: { profileId: string }) {
  const L = useLabels();
  const { t } = L;
  const { profile, applications } = useProfileData(profileId);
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
      window.setTimeout(() => resultRef.current?.focus(), 0);
    } catch (exc) {
      setError(errorText(exc));
    } finally {
      setBusy(null);
    }
  };

  const byScheme = new Map((applications.data ?? []).map((a) => [a.scheme_id, a]));
  const [latest, ...earlier] = decisions;
  const hasDocuments = !!profile.data?.documents.length;
  const status = (app: ProfileApplication | undefined) =>
    app ? (
      <>
        <VerdictBadge verdict={app.decision.verdict} />
        <AppStatusBadge status={app.status} />
      </>
    ) : (
      <span className="text-muted">{t("apply.notApplied")}</span>
    );

  return (
    <>
      <Panel title={t("apply.panel")} id="apply">
        <Loadable loading={schemes.loading && !schemes.data} error={schemes.error} label={t("apply.loading")}>
          {!hasDocuments && !profile.loading ? (
            <div className="mb-4">
              <Alert tone="warning">{t("apply.noDocs")}</Alert>
            </div>
          ) : null}
          <div className="table-wrap hidden md:block">
            <table className="data-table">
              <caption className="sr-only">{t("apply.caption")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("apply.col.scheme")}</th>
                  <th scope="col">{t("apply.col.status")}</th>
                  <th scope="col">{t("apply.col.action")}</th>
                </tr>
              </thead>
              <tbody>
                {(schemes.data ?? []).map((s) => {
                  const app = byScheme.get(s.id);
                  return (
                    <tr key={s.id}>
                      <th scope="row" className="min-w-[14rem] font-normal">
                        <span className="font-bold">{L.schemeName(s.id, s.name)}</span>
                        <span className="block text-muted">{L.schemeDescription(s.id, s.description)}</span>
                        <span className="block text-sm text-muted">{t("decision.ruleset", { version: s.ruleset_version })}</span>
                      </th>
                      <td className="min-w-[11rem]">
                        <div className="flex flex-col items-start gap-1.5">{status(app)}</div>
                      </td>
                      <td className="min-w-[10rem]">
                        <SchemeAction scheme={s} app={app} busy={busy} onApply={(id) => void apply(id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* Phones: one card per scheme, so the action is never off-screen. */}
          <ul className="space-y-3 md:hidden">
            {(schemes.data ?? []).map((s) => {
              const app = byScheme.get(s.id);
              return (
                <li key={s.id} className="border border-line p-4">
                  <h3 className="font-bold">{L.schemeName(s.id, s.name)}</h3>
                  <p className="text-muted">{L.schemeDescription(s.id, s.description)}</p>
                  <p className="text-sm text-muted">{t("decision.ruleset", { version: s.ruleset_version })}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">{status(app)}</div>
                  <SchemeAction scheme={s} app={app} busy={busy} onApply={(id) => void apply(id)} block />
                </li>
              );
            })}
          </ul>
        </Loadable>
        {error ? (
          <div className="mt-4">
            <Alert tone="error" title={t("apply.failed")}>
              <ErrorText text={error} />
            </Alert>
          </div>
        ) : null}
      </Panel>

      {latest ? (
        <section ref={resultRef} tabIndex={-1} className="panel outline-none" aria-labelledby="result-heading" aria-live="polite">
          <div className="panel-head">
            <h2 id="result-heading" className="text-xl font-bold">
              {t("apply.result", { scheme: L.schemeName(latest.scheme_id, latest.scheme_name) })}
            </h2>
          </div>
          <div className="panel-body space-y-5">
            <DecisionCard decision={latest} />
            <PossibleSchemes schemes={latest.possible_schemes} onApply={(id) => void apply(id)} busy={busy} />
            {earlier.length ? (
              <div>
                <h3 className="font-bold">{t("apply.earlier")}</h3>
                <ul className="mt-1 list-disc pl-6">
                  {earlier.map((d) => (
                    <li key={d.decision_id}>
                      {L.schemeName(d.scheme_id, d.scheme_name)}: {L.verdict(d.verdict)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}

// --- Track ----------------------------------------------------------------------------

export function CitizenTrack() {
  return (
    <CitizenShell titleKey="track.title" crumb leadKey="track.lead">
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
      aside={
        <button type="button" className="btn btn-quiet" onClick={() => void applications.reload()}>
          {t("ui.refresh")}
        </button>
      }
    >
      <Loadable loading={applications.loading && !applications.data} error={applications.error} label={t("track.loading")}>
        {!applications.data?.length ? (
          <p>
            <T k="track.none" links={{ apply: `/citizen/apply${query}` }} />
          </p>
        ) : (
          <div className="space-y-4">
            <div className="table-wrap">
              <table className="data-table">
                <caption className="sr-only">{t("track.caption")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("track.col.application")}</th>
                    <th scope="col">{t("track.col.status")}</th>
                    <th scope="col">{t("track.col.decision")}</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.data.map((a) => (
                    <tr key={a.application_id}>
                      <th scope="row" className="min-w-[11rem]">
                        #{a.application_id} {L.schemeName(a.scheme_id, a.scheme_name)}
                      </th>
                      <td>
                        <AppStatusBadge status={a.status} />
                        <span className="mt-1 block text-sm whitespace-nowrap text-muted">{L.time(a.decision.created_at)}</span>
                      </td>
                      <td>
                        <VerdictBadge verdict={a.decision.verdict} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {applications.data.map((a) => (
              <ApplicationRecord key={a.application_id} application={a} />
            ))}
          </div>
        )}
      </Loadable>
    </Panel>
  );
}

function ApplicationRecord({ application }: { application: ProfileApplication }) {
  const L = useLabels();
  const { t, lang } = L;
  const [open, setOpen] = useState(false);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || audit) return;
    api.audit(application.application_id).then(setAudit, (exc) => setError(errorText(exc)));
  }, [open, audit, application.application_id]);

  return (
    <details className="border border-line" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer bg-band px-4 py-3 font-bold text-accent">
        {t("track.record", { id: application.application_id, scheme: L.schemeName(application.scheme_id, application.scheme_name) })}
      </summary>
      <div className="space-y-5 px-4 py-4">
        <DecisionCard decision={application.decision} headingLevel={4} />
        <div>
          <h4 className="mb-2 font-bold">{t("track.history")}</h4>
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
  );
}
