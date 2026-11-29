import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { ApiError, api, demoPin } from "../api";
import { DOCUMENT_TYPES, documentLabel, formatTime, verdictLabel } from "../format";
import type { Audit, Decision, DemoDocument, Profile, ProfileApplication, Scheme, UploadResult } from "../types";
import { useApplicants } from "../components/applicants";
import { PORTAL } from "../components/Layout";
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

const TASKS: { path: string; label: string; body: string; icon: IconName }[] = [
  { path: "/citizen/upload", label: "Upload documents", body: "Add an identity card, income certificate or marksheet, and see what was read.", icon: "upload" },
  { path: "/citizen/apply", label: "Apply for schemes", body: "Check eligibility against every rule and apply with your verified documents.", icon: "check" },
  { path: "/citizen/track", label: "Track your applications", body: "See the status and the full decision record of each application.", icon: "clock" },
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

// --- Shell: header band, side navigation, profile ---------------------------------------

function CitizenShell({ title, crumb, lead, children }: { title: string; crumb?: string; lead: ReactNode; children: (profileId: string) => ReactNode }) {
  const [profileId, choose, query] = useProfileParam();
  useEffect(() => {
    document.title = `${title} · Citizen services · ${PORTAL}`;
  }, [title]);
  const crumbs = crumb ? [{ label: "Citizen services", to: `/citizen${query}` }, { label: crumb }] : [{ label: "Citizen services" }];

  return (
    <>
      <PageHeader crumbs={crumbs} title={title}>
        {lead}
      </PageHeader>
      <div className="wrap grid gap-6 py-6 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Citizen services" className="self-start border border-line">
          <p className="border-b border-line bg-band px-4 py-2 font-bold">Citizen services</p>
          <ul>
            {[{ path: "/citizen", label: "Overview" }, ...TASKS].map((t) => (
              <li key={t.path} className="border-b border-line last:border-b-0">
                <NavLink
                  to={`${t.path}${query}`}
                  end
                  className={({ isActive }) =>
                    cx(
                      "block border-l-4 px-4 py-2.5 no-underline",
                      isActive ? "border-accent bg-accent-soft font-bold text-ink" : "border-transparent text-accent hover:bg-band",
                    )
                  }
                >
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-6">
          <ProfilePicker profileId={profileId} onChoose={choose} compact={!!crumb} />
          {profileId || !crumb ? (
            children(profileId)
          ) : (
            <Alert tone="info" title="Choose a profile to continue">
              Select a synthetic profile above, or start a new one.
            </Alert>
          )}
        </div>
      </div>
    </>
  );
}

function ProfilePicker({ profileId, onChoose, compact }: { profileId: string; onChoose: (id: string) => void; compact: boolean }) {
  const profiles = useAsync(() => api.profiles(), []);
  const applicants = useApplicants();
  const [newId, setNewId] = useState("");
  const [newError, setNewError] = useState<string | null>(null);
  const ids = { select: useId(), fresh: useId() };

  const startNew = (e: FormEvent) => {
    e.preventDefault();
    const id = newId.trim();
    if (!PROFILE_ID.test(id)) {
      setNewError("Use 2 to 40 letters, numbers, hyphens or underscores, for example demo-live.");
      return;
    }
    setNewError(null);
    onChoose(id);
  };

  const known = profiles.data ?? [];
  const isNew = profileId && profiles.data && !known.some((p) => p.profile_id === profileId);
  const selected = known.find((p) => p.profile_id === profileId);
  const label = selected?.label;
  const example = known.find((p) => p.profile_id === "seed-below-marks");

  return (
    <Panel title={compact ? "Applicant profile" : "Step 1: choose an applicant profile"} id="choose-profile">
      <Loadable loading={profiles.loading && !profiles.data} error={profiles.error} label="Loading profiles…">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor={ids.select} className="field-label">
              Profile
              <Req />
            </label>
            <select id={ids.select} className="input" value={isNew ? "" : profileId} onChange={(e) => onChoose(e.target.value)}>
              <option value="">Select a profile…</option>
              {known.map((p) => (
                <option key={p.profile_id} value={p.profile_id}>
                  {applicants.name(p.profile_id)}
                </option>
              ))}
            </select>
            <span className="hint">
              {selected ? (
                <>
                  {label ? <>Scenario: {label}. </> : null}
                  {selected.documents} document{selected.documents === 1 ? "" : "s"} on file.
                </>
              ) : example ? (
                <>
                  Demo applicants already have verified documents. Try <strong>{applicants.person(example.profile_id)}</strong> to see a
                  rejection followed by a one-click fee waiver.
                </>
              ) : (
                <>Demo applicants already have verified documents on file.</>
              )}
            </span>
          </div>
          <form onSubmit={startNew} noValidate>
            <label htmlFor={ids.fresh} className="field-label">
              Or start a new profile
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
                Start
              </button>
            </div>
            <span id={`${ids.fresh}-hint`} className={cx("hint", newError && "font-semibold text-bad")}>
              {newError ?? "Letters, numbers, hyphens or underscores."}
            </span>
          </form>
        </div>
        {isNew ? (
          <div className="mt-4">
            <Alert tone="info">
              New profile <strong>{profileId}</strong>: upload its documents first. It is saved with the first upload.
            </Alert>
          </div>
        ) : null}
      </Loadable>
    </Panel>
  );
}

// --- Hub ------------------------------------------------------------------------------

export function CitizenHub() {
  const [, , query] = useProfileParam();
  return (
    <CitizenShell title="Citizen services" lead="Upload your documents once, then apply to any scheme. Every fact shows where it came from.">
      {() => (
        <Panel title="Step 2: choose a service" id="choose-service">
          <ul className="grid gap-4 md:grid-cols-3">
            {TASKS.map((t) => (
              <li key={t.path} className="border border-line border-t-4 border-t-accent p-4">
                <span className="text-accent">
                  <Icon name={t.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-2 text-lg font-bold">
                  <Link to={`${t.path}${query}`}>{t.label}</Link>
                </h3>
                <p className="mt-1">{t.body}</p>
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
    <CitizenShell title="Upload documents" crumb="Upload documents" lead="Each document is read once and reused for every scheme. PNG or JPG, up to 3 MB.">
      {(profileId) => <UploadPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function UploadPage({ profileId }: { profileId: string }) {
  const { profile } = useProfileData(profileId);
  return (
    <>
      <UploadForm profileId={profileId} onUploaded={() => void profile.reload()} />
      <Panel title="Documents on file" id="documents">
        <Loadable loading={profile.loading && !profile.data} error={profile.error} label="Loading documents…">
          <DocumentsOnFile profile={profile.data} />
        </Loadable>
      </Panel>
    </>
  );
}

function DocumentsOnFile({ profile }: { profile: Profile | null }) {
  if (!profile || !profile.documents.length) {
    return <p className="text-muted">No documents yet. Upload an identity card, an income certificate and a marksheet.</p>;
  }
  return (
    <div className="space-y-6">
      {profile.documents.map((doc) => (
        <article key={doc.document_id} aria-labelledby={`doc-${doc.document_id}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-1">
            <h3 id={`doc-${doc.document_id}`} className="text-lg font-bold">
              {documentLabel(doc.document_type)}
              {doc.filename ? <span className="ml-2 text-base font-normal text-muted">{doc.filename}</span> : null}
            </h3>
            <SourceBadge fact={{ source: doc.source, extraction_source: doc.extraction.source, extraction_model: doc.extraction.model }} />
          </div>
          <div className="mt-1">
            <QualityLine quality={doc.image_quality} />
          </div>
          {doc.extraction.error ? (
            <div className="mt-2">
              <Alert tone="error">Extraction error: {doc.extraction.error}</Alert>
            </div>
          ) : null}
          <div className="mt-3">
            <FactsTable facts={doc.facts} caption={`Fields read from the ${documentLabel(doc.document_type)}`} />
          </div>
        </article>
      ))}
    </div>
  );
}

function clientCheck(file: File): string | null {
  const name = file.name.toLowerCase();
  const typeOk = ["image/png", "image/jpeg"].includes(file.type) || /\.(png|jpe?g)$/.test(name);
  if (!typeOk) return "Only PNG or JPG images are accepted. PDF, GIF, WEBP and other files are not supported.";
  if (file.size > MAX_MB * 1024 * 1024) return `The file is larger than ${MAX_MB} MB. Upload a PNG or JPG image under ${MAX_MB} MB.`;
  if (file.size === 0) return "The file is empty. Choose a PNG or JPG image of the document.";
  return null;
}

function UploadForm({ profileId, onUploaded }: { profileId: string; onUploaded: () => void }) {
  const { status } = useSystem();
  const samples = useAsync<DemoDocument[]>(() => api.demoDocuments(), []);
  const applicants = useApplicants();
  const [docType, setDocType] = useState<string>("marksheet");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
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
      setFileError("Could not load that sample document. Try again.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setFileError("Choose an image file first, or pick a sample document.");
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
    applicants.byId.has(folder) ? applicants.person(folder) : folder === "prompt-injection" ? "hidden-instruction test" : "synthetic sample";

  return (
    <Panel title="Upload a document" id="upload">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <RequiredNote />
        <fieldset>
          <legend className="field-label">
            Document type
            <Req />
          </legend>
          <div className="flex flex-wrap gap-2">
            {DOCUMENT_TYPES.map((t) => (
              <label
                key={t}
                className={cx(
                  "flex min-h-[44px] cursor-pointer items-center gap-2 border px-3 py-2 font-semibold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus",
                  docType === t ? "border-accent bg-accent-soft text-ink" : "border-edge bg-surface text-ink",
                )}
              >
                <input type="radio" name="document_type" value={t} checked={docType === t} onChange={() => setDocType(t)} className="h-4 w-4 accent-[var(--color-accent)]" />
                {documentLabel(t)}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <span className="field-label" id={`${ids.input}-label`}>
            Document image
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
              <img src={preview} alt={`Preview of the selected file, ${file.name}`} className="max-h-40 max-w-full border border-line bg-surface" />
            ) : (
              <span className="text-muted">
                <Icon name="doc" className="h-8 w-8" />
              </span>
            )}
            <p className="font-semibold">{file ? file.name : "Drag and drop an image here"}</p>
            <p className="text-sm text-muted" id={ids.help}>
              {file ? `${(file.size / 1024).toFixed(0)} KB · ready to upload` : `PNG or JPG, up to ${MAX_MB} MB.`}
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
              {file ? "Choose a different file" : "Choose a file"}
            </button>
          </div>
          {fileError ? (
            <p className="mt-2 flex items-center gap-1.5 font-semibold text-bad" role="alert">
              <Icon name="cross" />
              {fileError}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={ids.sample} className="field-label">
            Or use a sample document
          </label>
          <select id={ids.sample} className="input" value={sample} onChange={(e) => void chooseSample(e.target.value)} disabled={!samples.data}>
            <option value="">{samples.data ? "Choose a synthetic sample…" : "Loading samples…"}</option>
            {samples.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {documentLabel(d.document_type)} · {sampleOwner(d.case)}
                {d.cached ? " · cached reading" : " · not cached"}
              </option>
            ))}
          </select>
          <span className="hint">
            Samples marked “cached reading” were read by the model in an earlier real run; their result is replayed and labelled{" "}
            <strong>cache</strong>, never live.
          </span>
        </div>

        {showPin ? (
          <div>
            <label htmlFor={ids.pin} className="field-label">
              Demo PIN (only for your own synthetic files)
            </label>
            <input id={ids.pin} type="password" className="input max-w-xs" value={pin} autoComplete="off" onChange={(e) => setPin(e.target.value)} />
          </div>
        ) : null}

        {status?.own_uploads_need_pin && !showPin ? (
          <p className="text-muted">
            This public demo accepts the sample documents only.{" "}
            <button type="button" className="font-semibold text-accent underline" onClick={() => setNeedsPin(true)}>
              I have the demo PIN
            </button>
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Reading the document…" : "Upload and read"}
          </button>
          {busy ? <Spinner label="Live extraction can take a few seconds, longer if the model is busy." /> : null}
        </div>
        {error ? (
          <Alert tone="error" title="Upload refused">
            {error}
          </Alert>
        ) : null}
      </form>

      {result ? <UploadOutcome result={result} /> : null}
    </Panel>
  );
}

function UploadOutcome({ result }: { result: UploadResult }) {
  const ext = result.extraction;
  const sourceSentence =
    ext.extraction_source === "live"
      ? `${ext.model} read this image just now.`
      : ext.extraction_source === "cache"
        ? `Read by ${ext.model} in an earlier real run and replayed from the cache. No model ran just now.`
        : `Source: ${ext.extraction_source}.`;
  return (
    <div className="mt-6 space-y-4 border-t border-line pt-5" aria-live="polite">
      <h3 className="text-lg font-bold">
        Result: {documentLabel(result.document_type)}, {result.filename}
      </h3>
      {result.status === "verified" ? (
        <Alert tone="success">Every field was read and verified.</Alert>
      ) : result.status === "flagged" ? (
        <Alert tone="warning">Some fields are flagged. An officer will check them. The reasons are listed below.</Alert>
      ) : (
        <Alert tone="error">The document could not be read, so every field goes to an officer.</Alert>
      )}
      <QualityLine quality={result.image_quality} />
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">Extraction:</span>
        <SourceBadge fact={{ source: "upload", extraction_source: ext.extraction_source, extraction_model: ext.model }} />
        <span className="text-muted">
          provider {ext.provider} · {ext.attempts} model call{ext.attempts === 1 ? "" : "s"} now · {sourceSentence}
        </span>
      </p>
      {ext.error ? <Alert tone="error">Extraction error: {ext.error}</Alert> : null}
      <FactsTable facts={result.facts} caption="Fields read from this upload" />
      {result.other_facts_changed.map((c) => (
        <Alert key={c.fact_id} tone="info">
          This upload changed an earlier fact: {c.field} is now {c.to} ({c.reasons.join("; ") || "checks passed"}).
        </Alert>
      ))}
    </div>
  );
}

// --- Apply ----------------------------------------------------------------------------

export function CitizenApply() {
  return (
    <CitizenShell title="Apply for schemes" crumb="Apply for schemes" lead="Each scheme checks your verified documents against its published rules. No new upload is needed.">
      {(profileId) => <ApplyPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function ApplyPage({ profileId }: { profileId: string }) {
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

  return (
    <>
      <Panel title="Schemes open for application" id="apply">
        <Loadable loading={schemes.loading && !schemes.data} error={schemes.error} label="Loading schemes…">
          {!hasDocuments && !profile.loading ? (
            <div className="mb-4">
              <Alert tone="warning">No documents on file yet. Applying without them sends the case to an officer.</Alert>
            </div>
          ) : null}
          <div className="table-wrap hidden md:block">
            <table className="data-table">
              <caption className="sr-only">Schemes, your current status, and the apply action</caption>
              <thead>
                <tr>
                  <th scope="col">Scheme</th>
                  <th scope="col">Your status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {(schemes.data ?? []).map((s) => {
                  const app = byScheme.get(s.id);
                  const locked = app?.awaiting_officer_decision || app?.decided_by_officer;
                  return (
                    <tr key={s.id}>
                      <th scope="row" className="min-w-[14rem] font-normal">
                        <span className="font-bold">{s.name}</span>
                        <span className="block text-muted">{s.description}</span>
                        <span className="block text-sm text-muted">Ruleset {s.ruleset_version}</span>
                      </th>
                      <td className="min-w-[11rem]">
                        {app ? (
                          <div className="flex flex-col items-start gap-1.5">
                            <VerdictBadge verdict={app.decision.verdict} />
                            <AppStatusBadge status={app.status} />
                          </div>
                        ) : (
                          <span className="text-muted">Not applied</span>
                        )}
                      </td>
                      <td className="min-w-[10rem]">
                        <button
                          type="button"
                          className="btn btn-primary w-full"
                          disabled={busy !== null || !!locked}
                          onClick={() => void apply(s.id)}
                          aria-label={`${app ? "Apply again for" : "Apply for"} ${s.name}`}
                        >
                          {busy === s.id ? "Applying…" : app ? "Apply again" : "Apply"}
                        </button>
                        {locked ? (
                          <span className="hint">{app?.awaiting_officer_decision ? "An officer is reviewing this application." : "An officer has decided this application."}</span>
                        ) : null}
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
              const locked = app?.awaiting_officer_decision || app?.decided_by_officer;
              return (
                <li key={s.id} className="border border-line p-4">
                  <h3 className="font-bold">{s.name}</h3>
                  <p className="text-muted">{s.description}</p>
                  <p className="text-sm text-muted">Ruleset {s.ruleset_version}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {app ? (
                      <>
                        <VerdictBadge verdict={app.decision.verdict} />
                        <AppStatusBadge status={app.status} />
                      </>
                    ) : (
                      <span className="text-muted">Not applied</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary mt-3 w-full"
                    disabled={busy !== null || !!locked}
                    onClick={() => void apply(s.id)}
                    aria-label={`${app ? "Apply again for" : "Apply for"} ${s.name}`}
                  >
                    {busy === s.id ? "Applying…" : app ? "Apply again" : "Apply"}
                  </button>
                  {locked ? (
                    <span className="hint">{app?.awaiting_officer_decision ? "An officer is reviewing this application." : "An officer has decided this application."}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Loadable>
        {error ? (
          <div className="mt-4">
            <Alert tone="error" title="Could not apply">
              {error}
            </Alert>
          </div>
        ) : null}
      </Panel>

      {latest ? (
        <section ref={resultRef} tabIndex={-1} className="panel outline-none" aria-labelledby="result-heading" aria-live="polite">
          <div className="panel-head">
            <h2 id="result-heading" className="text-xl font-bold">
              Result: {latest.scheme_name}
            </h2>
          </div>
          <div className="panel-body space-y-5">
            <DecisionCard decision={latest} />
            <PossibleSchemes schemes={latest.possible_schemes} onApply={(id) => void apply(id)} busy={busy} />
            {earlier.length ? (
              <div>
                <h3 className="font-bold">Earlier in this visit</h3>
                <ul className="mt-1 list-disc pl-6">
                  {earlier.map((d) => (
                    <li key={d.decision_id}>
                      {d.scheme_name}: {verdictLabel(d.verdict)}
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
    <CitizenShell title="Track your applications" crumb="Track your applications" lead="The status of each application, with the full decision record and history.">
      {(profileId) => <TrackPage key={profileId} profileId={profileId} />}
    </CitizenShell>
  );
}

function TrackPage({ profileId }: { profileId: string }) {
  const { applications } = useProfileData(profileId);
  const [, , query] = useProfileParam();
  return (
    <Panel title="Your applications" id="track" aside={<button type="button" className="btn btn-quiet" onClick={() => void applications.reload()}>Refresh</button>}>
      <Loadable loading={applications.loading && !applications.data} error={applications.error} label="Loading applications…">
        {!applications.data?.length ? (
          <p>
            No applications yet. <Link to={`/citizen/apply${query}`}>Apply for a scheme</Link>.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="table-wrap">
              <table className="data-table">
                <caption className="sr-only">Applications for this profile</caption>
                <thead>
                  <tr>
                    <th scope="col">Application</th>
                    <th scope="col">Status</th>
                    <th scope="col">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.data.map((a) => (
                    <tr key={a.application_id}>
                      <th scope="row" className="min-w-[11rem]">
                        #{a.application_id} {a.scheme_name}
                      </th>
                      <td>
                        <AppStatusBadge status={a.status} />
                        <span className="mt-1 block text-sm whitespace-nowrap text-muted">{formatTime(a.decision.created_at)}</span>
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
        Application #{application.application_id}: {application.scheme_name}. Decision record and history
      </summary>
      <div className="space-y-5 px-4 py-4">
        <DecisionCard decision={application.decision} headingLevel={4} />
        <div>
          <h4 className="mb-2 font-bold">History</h4>
          {error ? <Alert tone="error">{error}</Alert> : audit ? <AuditTimeline events={audit.events} /> : <Spinner label="Loading the history…" />}
        </div>
      </div>
    </details>
  );
}
