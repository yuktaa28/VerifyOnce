// Same-origin client for the VerifyOnce API. The site and the API are served by one process.

import type {
  Audit,
  CaseDetail,
  Decision,
  DemoDocument,
  EvidenceResult,
  Health,
  Profile,
  ProfileApplication,
  ProfileSummary,
  QueueRow,
  Scheme,
  Status,
  UploadResult,
} from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const PIN_KEY = "verifyonce.demoPin";
const TOKENS_KEY = "verifyonce.profileTokens";
const PROFILE_TOKEN_HEADER = "X-Profile-Token";

/**
 * Private profiles: the token the server gave when this browser created a profile. It is
 * the only way back into that profile, so it is kept in this browser (localStorage).
 * Demo applicants have no token: they are public.
 */
export const profileTokens = {
  all(): Record<string, string> {
    try {
      const raw = JSON.parse(window.localStorage.getItem(TOKENS_KEY) ?? "{}");
      return raw && typeof raw === "object" ? (raw as Record<string, string>) : {};
    } catch {
      return {};
    }
  },
  get(profileId: string): string | undefined {
    return this.all()[profileId];
  },
  set(profileId: string, token: string): void {
    try {
      window.localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...this.all(), [profileId]: token }));
    } catch {
      /* storage unavailable: the profile can only be used in this page view */
    }
  },
  ids(): string[] {
    return Object.keys(this.all());
  },
};

// The officer PIN, if typed for an upload, lives only in this browser tab's session storage, after the visitor types it.
export const demoPin = {
  get(): string {
    try {
      return window.sessionStorage.getItem(PIN_KEY) ?? "";
    } catch {
      return "";
    }
  },
  set(pin: string): void {
    try {
      if (pin) window.sessionStorage.setItem(PIN_KEY, pin);
      else window.sessionStorage.removeItem(PIN_KEY);
    } catch {
      /* storage unavailable: the PIN is simply not remembered */
    }
  },
};

function detailMessage(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => (typeof d === "object" && d && "msg" in d ? String((d as { msg: unknown }).msg) : String(d)))
      .join("; ");
  }
  if (status === 404) return "Not found.";
  return `The server answered with an error (HTTP ${status}).`;
}

async function request<T>(path: string, init: RequestInit & { pin?: boolean; profile?: string } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.pin) {
    const pin = demoPin.get();
    if (pin) headers.set("X-Demo-Pin", pin);
  }
  const token = init.profile ? profileTokens.get(init.profile) : undefined;
  if (token) headers.set(PROFILE_TOKEN_HEADER, token);
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers, credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "Can't reach the VerifyOnce server. Check that it is running, then try again.");
  }
  let body: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }
  if (!response.ok) throw new ApiError(response.status, detailMessage(body, response.status));
  return body as T;
}

const json = (data: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

/** The public demo applicants (every profile for a signed-in officer), plus this browser's own profiles. */
async function profiles(): Promise<ProfileSummary[]> {
  const listed = await request<ProfileSummary[]>("/profiles");
  const known = new Set(listed.map((p) => p.profile_id));
  const own = await Promise.all(
    profileTokens
      .ids()
      .filter((id) => !known.has(id))
      .map((id) => api.profile(id).catch(() => null)),
  );
  for (const p of own) {
    if (p) listed.push({ profile_id: p.profile_id, label: p.label, documents: p.documents.length, applications: 0, demo: false });
  }
  return listed;
}

export const api = {
  status: () => request<Status>("/status"),
  health: () => request<Health>("/health"),
  profiles,
  profile: (id: string) => request<Profile>(`/profiles/${encodeURIComponent(id)}`, { profile: id }),
  profileApplications: (id: string) =>
    request<ProfileApplication[]>(`/profiles/${encodeURIComponent(id)}/applications`, { profile: id }),
  schemes: () => request<Scheme[]>("/schemes"),
  demoDocuments: () => request<DemoDocument[]>("/demo-documents"),
  checkPin: () => request<{ ok: boolean }>("/demo-pin", { method: "POST", pin: true }),

  async upload(profileId: string, documentType: string, file: File) {
    const form = new FormData();
    form.append("document_type", documentType);
    form.append("file", file, file.name);
    const result = await request<UploadResult>(`/profiles/${encodeURIComponent(profileId)}/documents`, {
      method: "POST",
      body: form,
      pin: true,
      profile: profileId,
    });
    if (result.profile_token) profileTokens.set(profileId, result.profile_token);
    return result;
  },
  apply: (profileId: string, schemeId: string) =>
    request<Decision>(`/profiles/${encodeURIComponent(profileId)}/applications`, {
      ...json({ scheme_id: schemeId }),
      profile: profileId,
    }),
  /** An application's history: the citizen sends their profile token, an officer their session. */
  audit: (id: number, profileId?: string) => request<Audit>(`/applications/${id}/audit`, { profile: profileId }),

  /** A document's original image as a local object URL (the request carries the profile token). */
  async image(url: string, profileId?: string): Promise<string> {
    const headers = new Headers();
    const token = profileId ? profileTokens.get(profileId) : undefined;
    if (token) headers.set(PROFILE_TOKEN_HEADER, token);
    const response = await fetch(url, { headers, credentials: "same-origin" });
    if (!response.ok) throw new ApiError(response.status, "The original image could not be loaded.");
    return URL.createObjectURL(await response.blob());
  },

  // Officers sign in with their name and the officer PIN; the session is an HttpOnly cookie.
  officerSession: () => request<{ officer: string | null }>("/officer/session"),
  officerSignIn: (name: string, pin: string) => request<{ officer: string }>("/officer/session", json({ name, pin })),
  officerSignOut: () => request<{ signed_out: boolean }>("/officer/session", { method: "DELETE" }),
  queue: () => request<QueueRow[]>("/officer/queue"),
  caseDetail: (id: number) => request<CaseDetail>(`/officer/cases/${id}`),
  resolveEvidence: (id: number, body: { fact_id: number; resolution: "confirm" | "reject"; reason: string; officer: string }) =>
    request<EvidenceResult>(`/officer/cases/${id}/evidence`, json(body)),
  decide: (
    id: number,
    body: { action: "approve" | "reject" | "override"; verdict?: "approve" | "reject"; reason: string; officer: string },
  ) => request<Decision>(`/officer/cases/${id}/decision`, json(body)),
};
