// Labels and value formatting. Mirrors frontend/ui.py so both UIs say the same thing.

import type { Fact, ImageQuality, Verdict } from "./types";

export const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  date_of_birth: "Date of birth",
  state: "State",
  annual_income_inr: "Annual income",
  marks_percent: "Marks",
  id_last4: "ID number",
};

export const DOCUMENT_LABELS: Record<string, string> = {
  identity_card: "Identity card",
  income_certificate: "Income certificate",
  marksheet: "Marksheet",
};

export const DOCUMENT_TYPES = ["identity_card", "income_certificate", "marksheet"] as const;

export const VERDICT_LABELS: Record<Verdict, string> = {
  approve: "Approved",
  reject: "Not eligible",
  needs_human_review: "Needs officer review",
};

export const FACT_STATUS_LABELS: Record<string, string> = {
  verified: "Verified",
  flagged: "Flagged",
  rejected: "Rejected by officer",
  unverified: "Unverified",
};

export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export function documentLabel(type: string | null | undefined): string {
  if (!type) return "Document";
  return DOCUMENT_LABELS[type] ?? type.replace(/_/g, " ");
}

export function verdictLabel(verdict: string | null | undefined): string {
  return (verdict && VERDICT_LABELS[verdict as Verdict]) || verdict || "—";
}

/** Indian digit grouping: 210000 -> ₹2,10,000. */
export function inr(amount: number): string {
  const digits = String(Math.trunc(amount));
  if (digits.length <= 3) return `₹${digits}`;
  let head = digits.slice(0, -3);
  const tail = digits.slice(-3);
  const groups: string[] = [];
  while (head.length > 2) {
    groups.unshift(head.slice(-2));
    head = head.slice(0, -2);
  }
  return "₹" + [...(head ? [head] : []), ...groups].join(",") + "," + tail;
}

/** Display a fact value. ID numbers are always masked. */
export function showValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "— unreadable —";
  if (field === "id_last4") return `XXXX XXXX ${String(value)}`;
  if (field === "annual_income_inr" && typeof value === "number") return inr(value);
  if (field === "marks_percent" && typeof value === "number") return `${Number(value.toFixed(2))}%`;
  return String(value);
}

export type SourceKind = "live" | "cache" | "seed" | "unknown";

/** Where a fact came from. Cached or seeded values are never labelled live. */
export function sourceOf(fact: Pick<Fact, "source" | "extraction_source" | "extraction_model">): {
  kind: SourceKind;
  label: string;
  title: string;
} {
  if (fact.source === "seed") {
    return { kind: "seed", label: "seed fixture · no model", title: "Values loaded from the seed fixtures. No model ran." };
  }
  const model = fact.extraction_model || "no model";
  if (fact.extraction_source === "live") {
    return { kind: "live", label: `live · ${model}`, title: `${model} read this image when it was uploaded.` };
  }
  if (fact.extraction_source === "cache") {
    return {
      kind: "cache",
      label: `cache · ${model}`,
      title: `${model} read this exact file in an earlier real run; the stored reply was replayed. No model ran for this upload.`,
    };
  }
  return { kind: "unknown", label: `${fact.extraction_source || "unknown"} · ${model}`, title: "Source not recorded." };
}

export function imageQualityLine(q: ImageQuality | null | undefined): string {
  if (!q) return "Image quality: not measured";
  if (q.sharpness === undefined || q.contrast === undefined) {
    return `Image quality: ${q.ok ? "ok" : "LOW QUALITY"} (seed label)`;
  }
  return (
    `Image quality: sharpness ${q.sharpness.toFixed(1)} (min ${q.min_sharpness}), ` +
    `contrast ${q.contrast.toFixed(1)} (min ${q.min_contrast}) → ` +
    (q.ok ? "ok" : "LOW QUALITY: blurry or low-contrast")
  );
}

// --- Dates: one format everywhere, in Indian Standard Time ------------------------------
// "28 Nov 2026, 4:37 pm IST". Built from numeric parts so the browser's language cannot
// change it (for example "Sept" or "PM"). The API keeps ISO timestamps.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST_PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h12",
});

export function istParts(date: Date): Record<string, string> {
  return Object.fromEntries(IST_PARTS.formatToParts(date).map((p) => [p.type, p.value]));
}

/** Language-file keys for the month abbreviations, January first. */
export const MONTH_NUMBERS_TO_KEYS = Array.from({ length: 12 }, (_, i) => `date.month.${i + 1}`);

/** API timestamps are UTC; some carry no zone marker. Returns e.g. "28 Nov 2026, 4:37 pm IST". */
export function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  const p = istParts(date);
  return `${Number(p.day)} ${MONTHS[Number(p.month) - 1]} ${p.year}, ${Number(p.hour)}:${p.minute} ${p.dayPeriod.toLowerCase()} IST`;
}

/** A calendar date with no time, such as "2026-11-28", shown as "28 Nov 2026". */
export function formatDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return isoDate;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

/** Who did something. Citizens are shown by name (never by profile ID) when a lookup is given. */
export function actorLabel(actor: string, personName?: (profileId: string) => string): string {
  if (actor === "evaluator") return "Rules engine";
  if (actor === "demo-reset") return "Demo setup";
  if (actor.startsWith("officer:")) return `${actor.slice("officer:".length)} (officer)`;
  if (actor.startsWith("citizen:")) {
    const id = actor.slice("citizen:".length);
    return `${personName ? personName(id) : id} (citizen)`;
  }
  return actor;
}
