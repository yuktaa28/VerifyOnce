// Language-aware labels for values that come from the API: verdicts, statuses, fields,
// documents, dates, scheme texts and scenario descriptions.

import { ENGLISH, formatDateIn, formatTimeIn, useI18n } from "./i18n";
import type { ImageQuality } from "./types";
import { inr } from "./format";

const APP_STATUS: Record<string, string> = {
  "awaiting officer decision": "appStatus.awaiting",
  "decided by officer": "appStatus.officer",
  "decided automatically": "appStatus.automatic",
};

export function useLabels() {
  const i = useI18n();
  const { t } = i;
  /** Translate a known API text only if it still matches the English we translated. */
  const known = (key: string, english: string | null | undefined): string =>
    english != null && ENGLISH[key] === english ? t(key) : english ?? "";
  const has = (key: string) => key in ENGLISH;

  return {
    ...i,
    verdict: (v: string | null | undefined) => (v ? (has(`verdict.${v}`) ? t(`verdict.${v}`) : v) : "—"),
    factStatus: (s: string) => (has(`fact.${s}`) ? t(`fact.${s}`) : s),
    appStatus: (s: string) => (APP_STATUS[s] ? t(APP_STATUS[s]) : s),
    field: (f: string) => (has(`field.${f}`) ? t(`field.${f}`) : f.replace(/_/g, " ")),
    doc: (d: string | null | undefined) => (!d ? t("doc.unknown") : has(`doc.${d}`) ? t(`doc.${d}`) : d.replace(/_/g, " ")),
    issue: (code: string) => (has(`issue.${code}`) ? t(`issue.${code}`) : code),
    value: (field: string, value: unknown): string => {
      if (value === null || value === undefined || value === "") return t("value.unreadable");
      if (field === "id_last4") return `XXXX XXXX ${String(value)}`;
      if (field === "annual_income_inr" && typeof value === "number") return inr(value);
      if (field === "marks_percent" && typeof value === "number") return `${Number(value.toFixed(2))}%`;
      return String(value);
    },
    quality: (q: ImageQuality | null | undefined): string => {
      if (!q) return t("quality.notMeasured");
      if (q.sharpness === undefined || q.contrast === undefined) return t("quality.seed", { result: t(q.ok ? "quality.ok" : "quality.low") });
      return t("quality.line", {
        sharpness: q.sharpness.toFixed(1),
        minSharpness: String(q.min_sharpness),
        contrast: q.contrast.toFixed(1),
        minContrast: String(q.min_contrast),
        result: t(q.ok ? "quality.ok" : "quality.lowLong"),
      });
    },
    time: (iso: string | null | undefined) => formatTimeIn(i, iso),
    date: (iso: string) => formatDateIn(i, iso),
    actor: (actor: string, person?: (profileId: string) => string): string => {
      if (actor === "evaluator") return t("actor.evaluator");
      if (actor === "demo-reset") return t("actor.demoReset");
      if (actor.startsWith("officer:")) return t("actor.officer", { name: actor.slice("officer:".length) });
      if (actor.startsWith("citizen:")) {
        const id = actor.slice("citizen:".length);
        return t("actor.citizen", { name: person ? person(id) : id });
      }
      return actor;
    },
    schemeName: (id: string, english: string) => known(`scheme.${id}.name`, english),
    schemeDescription: (id: string, english: string) => known(`scheme.${id}.description`, english),
    scenario: (profileId: string, english: string | null | undefined) => known(`scenario.${profileId}`, english),
  };
}

export type Labels = ReturnType<typeof useLabels>;
