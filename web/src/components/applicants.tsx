// Friendly applicant names. Profiles keep their IDs (seed-below-marks, ...) in the API and
// the URL; the UI shows the name read from the profile's own documents instead.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api";
import { useI18n } from "../i18n";
import type { Profile, ProfileSummary } from "../types";

export interface Applicant {
  id: string;
  /** The name on the profile's documents, or null when no name has been read yet. */
  name: string | null;
  /** True when that name comes from a verified fact. */
  nameVerified: boolean;
  /** The scenario description (the profile's label), if any. */
  scenario: string | null;
  documents: number;
}

const DOCUMENT_ORDER = ["identity_card", "income_certificate", "marksheet"];

/** The name from a verified name fact (identity card first); otherwise the best unverified one. */
export function applicantName(profile: Profile | null): { name: string | null; verified: boolean } {
  if (!profile) return { name: null, verified: false };
  const facts = profile.documents
    .slice()
    .sort((a, b) => DOCUMENT_ORDER.indexOf(a.document_type) - DOCUMENT_ORDER.indexOf(b.document_type))
    .flatMap((d) => d.facts)
    .filter((f) => f.field === "name" && typeof f.value === "string" && f.value.trim());
  const verified = facts.find((f) => f.verification_status === "verified");
  if (verified) return { name: String(verified.value), verified: true };
  const other = facts.find((f) => f.verification_status !== "rejected");
  return other ? { name: String(other.value), verified: false } : { name: null, verified: false };
}

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** "Arjun Mehta (demo applicant)", "Ishan Rao (demo applicant, name not verified)", ... */
export function displayName(applicant: Applicant | undefined, id: string, t: Translate): string {
  if (applicant?.name) return t(applicant.nameVerified ? "applicant.label" : "applicant.labelUnverified", { name: applicant.name });
  return fallbackName(id, t);
}

/** Just the person: "Arjun Mehta", for sentences such as audit entries. */
export function personName(applicant: Applicant | undefined, id: string, t: Translate): string {
  return applicant?.name ?? fallbackName(id, t);
}

function fallbackName(id: string, t: Translate): string {
  // A seeded ID is never shown. A profile a visitor started has no name until a document is
  // read, so the ID they typed themselves is the only way to tell it apart.
  if (!id || id.startsWith("seed-")) return t("applicant.demo");
  return t("applicant.new", { id });
}

interface ApplicantsData {
  byId: Map<string, Applicant>;
  loaded: boolean;
  refresh: () => void;
}

const ApplicantsContext = createContext<ApplicantsData>({ byId: new Map(), loaded: false, refresh: () => {} });

async function loadApplicants(): Promise<Map<string, Applicant>> {
  const summaries: ProfileSummary[] = await api.profiles();
  const profiles = await Promise.all(summaries.map((s) => api.profile(s.profile_id).catch(() => null)));
  const map = new Map<string, Applicant>();
  summaries.forEach((s, i) => {
    const { name, verified } = applicantName(profiles[i]);
    map.set(s.profile_id, { id: s.profile_id, name, nameVerified: verified, scenario: s.label, documents: s.documents });
  });
  return map;
}

export function ApplicantsProvider({ children }: { children: ReactNode }) {
  const [byId, setById] = useState<Map<string, Applicant>>(new Map());
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    loadApplicants()
      .then((map) => {
        setById(map);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<ApplicantsData>(() => ({ byId, loaded, refresh }), [byId, loaded, refresh]);
  return <ApplicantsContext.Provider value={value}>{children}</ApplicantsContext.Provider>;
}

/** Applicant names in the language of this part of the page (English in the officer console). */
export function useApplicants() {
  const data = useContext(ApplicantsContext);
  const { t } = useI18n();
  return {
    ...data,
    name: (id: string) => displayName(data.byId.get(id), id, t),
    person: (id: string) => personName(data.byId.get(id), id, t),
    scenario: (id: string) => data.byId.get(id)?.scenario ?? null,
  };
}
