// Friendly applicant names. Profiles keep their IDs (seed-below-marks, ...) in the API and
// the URL; the UI shows the name read from the profile's own documents instead.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api";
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

/** "Arjun Mehta (demo applicant)", "Ishan Rao (demo applicant, name not verified)", ... */
export function displayName(applicant: Applicant | undefined, id: string): string {
  if (applicant?.name) return `${applicant.name} (demo applicant${applicant.nameVerified ? "" : ", name not verified"})`;
  return fallbackName(id, applicant);
}

/** Just the person: "Arjun Mehta", for sentences such as audit entries. */
export function personName(applicant: Applicant | undefined, id: string): string {
  return applicant?.name ?? fallbackName(id, applicant);
}

function fallbackName(id: string, applicant: Applicant | undefined): string {
  // A seeded ID is never shown. A profile a visitor started has no name until a document is
  // read, so the ID they typed themselves is the only way to tell it apart.
  if (id.startsWith("seed-")) return "Demo applicant";
  return applicant || id ? `New applicant “${id}”` : "Applicant";
}

interface ApplicantsState {
  byId: Map<string, Applicant>;
  loaded: boolean;
  refresh: () => void;
  name: (id: string) => string;
  person: (id: string) => string;
  scenario: (id: string) => string | null;
}

const ApplicantsContext = createContext<ApplicantsState>({
  byId: new Map(),
  loaded: false,
  refresh: () => {},
  name: (id) => displayName(undefined, id),
  person: (id) => personName(undefined, id),
  scenario: () => null,
});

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

  const value = useMemo<ApplicantsState>(
    () => ({
      byId,
      loaded,
      refresh,
      name: (id) => displayName(byId.get(id), id),
      person: (id) => personName(byId.get(id), id),
      scenario: (id) => byId.get(id)?.scenario ?? null,
    }),
    [byId, loaded, refresh],
  );
  return <ApplicantsContext.Provider value={value}>{children}</ApplicantsContext.Provider>;
}

export const useApplicants = () => useContext(ApplicantsContext);
