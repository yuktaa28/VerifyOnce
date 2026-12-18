import { createContext, useCallback, useContext, useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { api, ApiError } from "../api";
import { EnglishOnly, useI18n } from "../i18n";
import { useApplicants } from "./applicants";
import { PORTAL } from "./Layout";
import { useSystem } from "./status";
import { Alert, Icon, IconTile, LoadingBlock, PageHeader, Req, RequiredNote, errorText } from "./ui";

// --- Officer session ---------------------------------------------------------------------

interface OfficerSession {
  /** The signed-in officer's name, or null. */
  officer: string | null;
  /** False until the first check with the server has answered. */
  checked: boolean;
  signIn: (name: string, pin: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<OfficerSession>({
  officer: null,
  checked: false,
  signIn: async () => {},
  signOut: async () => {},
});

/** Officers sign in with their name and the officer PIN; the session is an HttpOnly cookie. */
export function OfficerSessionProvider({ children }: { children: ReactNode }) {
  const [officer, setOfficer] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const applicants = useApplicants();

  useEffect(() => {
    api
      .officerSession()
      .then((s) => setOfficer(s.officer), () => setOfficer(null))
      .finally(() => setChecked(true));
  }, []);

  const signIn = useCallback(
    async (name: string, pin: string) => {
      const s = await api.officerSignIn(name, pin);
      setOfficer(s.officer);
      applicants.refresh(); // an officer may see every applicant's name
    },
    [applicants],
  );
  const signOut = useCallback(async () => {
    await api.officerSignOut().catch(() => undefined);
    setOfficer(null);
    applicants.refresh();
  }, [applicants]);

  return <SessionContext.Provider value={{ officer, checked, signIn, signOut }}>{children}</SessionContext.Provider>;
}

export const useOfficerSession = () => useContext(SessionContext);

// --- Scope: English only, and only for a signed-in officer -------------------------------

/** The officer console is English only, and shows nothing until an officer signs in. */
export function OfficerScope({ children }: { children: ReactNode }) {
  const { lang, t } = useI18n();
  const { officer, checked } = useOfficerSession();
  return (
    <>
      {lang !== "en" ? (
        <p className="border-b border-info-edge bg-info-bg" data-officer-english-note="">
          <span className="wrap block py-2 text-sm text-ink">{t("i18n.officerEnglish")}</span>
        </p>
      ) : null}
      <EnglishOnly>
        {!checked ? (
          <div className="wrap py-10">
            <LoadingBlock label="Checking your officer session…" />
          </div>
        ) : officer ? (
          children
        ) : (
          <OfficerSignIn />
        )}
      </EnglishOnly>
    </>
  );
}

function OfficerSignIn() {
  const { status } = useSystem();
  const { signIn } = useOfficerSession();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const ids = { name: useId(), pin: useId() };

  useEffect(() => {
    document.title = `Officer sign-in · ${PORTAL}`;
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setProblem("Enter your officer name.");
    if (!pin.trim()) return setProblem("Enter the officer PIN.");
    setBusy(true);
    setProblem(null);
    try {
      await signIn(name.trim(), pin.trim());
    } catch (exc) {
      setProblem(exc instanceof ApiError ? exc.message : errorText(exc));
    } finally {
      setBusy(false);
    }
  };

  const off = status && !status.officer_sign_in;
  return (
    <>
      <PageHeader crumbs={[{ label: "Officer console" }]} title="Officer console" eyebrow="Officer operations" icon="briefcase">
        Officer pages show applicants' documents and decisions, so they need an officer to sign in.
      </PageHeader>
      <div className="wrap py-6 sm:py-8">
        <section className="panel max-w-xl" aria-labelledby="officer-sign-in">
          <div className="panel-head flex items-center gap-3">
            <IconTile name="lock" size="sm" />
            <h2 id="officer-sign-in" className="text-lg font-bold text-heading sm:text-xl">
              Officer sign-in
            </h2>
          </div>
          <div className="panel-body">
            {off ? (
              <Alert tone="warning" title="Officer sign-in is turned off">
                No officer PIN is set on this server. Start it with OFFICER_PIN set; on a local run, scripts/serve.py makes one and
                prints it in its window.
              </Alert>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate aria-label="Officer sign-in">
                <RequiredNote />
                <div>
                  <label htmlFor={ids.name} className="field-label">
                    Officer name
                    <Req />
                  </label>
                  <input id={ids.name} className="input" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
                  <span className="hint">Recorded on every action you take in this session.</span>
                </div>
                <div>
                  <label htmlFor={ids.pin} className="field-label">
                    Officer PIN
                    <Req />
                  </label>
                  <input
                    id={ids.pin}
                    type="password"
                    className="input"
                    value={pin}
                    autoComplete="current-password"
                    aria-describedby={`${ids.pin}-hint`}
                    onChange={(e) => setPin(e.target.value)}
                  />
                  <span id={`${ids.pin}-hint`} className="hint">
                    Given to officers only. On a local run, scripts/serve.py prints it in its window.
                  </span>
                </div>
                {problem ? (
                  <Alert tone="error" title="Could not sign in">
                    {problem}
                  </Alert>
                ) : null}
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <Icon name="lock" />
                  {busy ? "Signing in…" : "Sign in"}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

/** The signed-in officer's name, used on every officer action. */
export function useOfficerName(): string {
  return useOfficerSession().officer ?? "";
}

/** Who is signed in, and a way out. Every officer action is recorded under this name. */
export function OfficerIdentity({ stacked = false }: { stacked?: boolean }) {
  const { officer, signOut } = useOfficerSession();
  return (
    <section className="panel" aria-labelledby="officer-identity">
      <div className={stacked ? "panel-body space-y-3" : "panel-body flex flex-wrap items-center justify-between gap-3"}>
        <div className="flex items-center gap-3">
          <IconTile name="person" size="sm" />
          <div>
            <h2 id="officer-identity" className="text-lg font-bold text-heading">
              Officer details
            </h2>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ok">
              <Icon name="check" className="h-3.5 w-3.5" />
              Signed in as {officer}
            </p>
          </div>
        </div>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
    </section>
  );
}
