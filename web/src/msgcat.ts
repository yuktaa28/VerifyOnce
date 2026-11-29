// Translating the backend's English sentences (verdict reasons, rule results, flag reasons,
// common errors) without changing the API. Each "msg.*" entry in en.json is an English
// template with named placeholders; it is turned into a pattern that recognises the
// backend's sentence. The same key in hi.json / mr.json gives the translated template.
//
// Placeholder names decide how a value is handled:
//   {scheme}             a scheme name, translated through scheme.<id>.name
//   {field}              a backend field label, translated through field.<field>.long
//   {doc} / {docs}       one or more document labels, translated through doc.<type>
//   {from} / {to}        a verdict code, translated through verdict.<code>
//   {issue} {problem}    a nested sentence, translated through the catalogue
//   {failed} {passed} {problems} {details}   sentences joined by "; "
//   {groups}             sentences joined by " vs "      {others}  sentences joined by ", "
//   anything else        a value kept exactly as written (amounts, names, numbers, notes)
// If any part cannot be translated, the whole sentence stays in English.

import type { Dict } from "./i18n";

type Kind = "scheme" | "field" | "doc" | "docs" | "verdict" | "msg" | "list" | "value";

const LISTS: Record<string, string> = { failed: "; ", passed: "; ", problems: "; ", details: "; ", groups: " vs ", others: ", " };
const KINDS: Record<string, Kind> = {
  scheme: "scheme",
  field: "field",
  doc: "doc",
  docs: "docs",
  from: "verdict",
  to: "verdict",
  verdict: "verdict",
  issue: "msg",
  problem: "msg",
};

/** The backend's English field labels (backend/fields.py) and document labels. */
export const BACKEND_FIELDS: Record<string, string> = {
  name: "Name",
  date_of_birth: "Date of birth",
  state: "State",
  annual_income_inr: "Annual income",
  marks_percent: "Marks percentage",
  id_last4: "ID number (last 4 digits)",
};
export const BACKEND_DOCS: Record<string, string> = {
  identity_card: "identity card",
  income_certificate: "income certificate",
  marksheet: "marksheet",
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const alt = (values: string[]) => values.slice().sort((a, b) => b.length - a.length).map(escape).join("|");
const FIELD_ALT = alt(Object.values(BACKEND_FIELDS));
const DOC_ALT = alt(Object.values(BACKEND_DOCS));

function kindOf(name: string): Kind {
  if (name in LISTS) return "list";
  return KINDS[name] ?? "value";
}

function slotPattern(kind: Kind): string {
  switch (kind) {
    case "field":
      return `(${FIELD_ALT})`;
    case "doc":
      return `(${DOC_ALT})`;
    case "docs":
      return `((?:${DOC_ALT})(?:, (?:${DOC_ALT}))*)`;
    case "verdict":
      return "(approve|reject|needs_human_review)";
    default:
      return "(.+?)";
  }
}

interface Entry {
  key: string;
  re: RegExp;
  slots: string[];
}

let cache: { source: Dict; entries: Entry[] } | null = null;

function entriesFor(en: Dict): Entry[] {
  if (cache?.source === en) return cache.entries;
  const entries: Entry[] = [];
  for (const [key, template] of Object.entries(en)) {
    if (!key.startsWith("msg.") || key.startsWith("msg.sep.")) continue;
    const slots: string[] = [];
    let pattern = "";
    let last = 0;
    for (const m of template.matchAll(/\{(\w+)\}/g)) {
      pattern += escape(template.slice(last, m.index));
      pattern += slotPattern(kindOf(m[1]));
      slots.push(m[1]);
      last = (m.index ?? 0) + m[0].length;
    }
    pattern += escape(template.slice(last));
    entries.push({ key, re: new RegExp(`^${pattern}$`, "i"), slots });
  }
  // More literal text first, so "Not eligible …. Passed: …" wins over "Not eligible …".
  entries.sort((a, b) => b.re.source.replace(/\(.*?\)/g, "").length - a.re.source.replace(/\(.*?\)/g, "").length);
  cache = { source: en, entries };
  return entries;
}

interface Ctx {
  dict: Dict;
  en: Dict;
}

function byEnglish(en: Dict, prefix: string, suffix: string, english: string): string | null {
  const wanted = english.trim().toLowerCase();
  for (const [key, value] of Object.entries(en)) {
    if (key.startsWith(prefix) && key.endsWith(suffix) && value.toLowerCase() === wanted) return key;
  }
  return null;
}

function slotValue(name: string, raw: string, ctx: Ctx): string | null {
  const kind = kindOf(name);
  const word = (key: string | null) => (key && ctx.dict[key] ? ctx.dict[key] : null);
  switch (kind) {
    case "field": {
      const field = Object.keys(BACKEND_FIELDS).find((f) => BACKEND_FIELDS[f].toLowerCase() === raw.toLowerCase());
      return word(field ? `field.${field}.long` : null);
    }
    case "doc": {
      const doc = Object.keys(BACKEND_DOCS).find((d) => BACKEND_DOCS[d] === raw.toLowerCase());
      return word(doc ? `doc.${doc}` : null);
    }
    case "docs": {
      const parts = raw.split(", ").map((d) => slotValue("doc", d, ctx));
      return parts.includes(null) ? null : parts.join(ctx.dict["msg.sep.comma"] ?? ", ");
    }
    case "scheme":
      return word(byEnglish(ctx.en, "scheme.", ".name", raw));
    case "verdict":
      return word(`verdict.${raw.toLowerCase()}`);
    case "msg":
      return translateMessage(raw, ctx);
    case "list": {
      const sep = LISTS[name];
      const parts = raw.split(sep).map((p) => translateMessage(p, ctx));
      if (parts.includes(null)) return null;
      const joined = sep === " vs " ? ` ${ctx.dict["msg.sep.vs"] ?? "vs"} ` : sep === ", " ? ctx.dict["msg.sep.comma"] ?? ", " : sep;
      return parts.join(joined);
    }
    default:
      return raw;
  }
}

/** The sentence in ctx.dict's language, or null when it cannot be fully translated. */
export function translateMessage(english: string, ctx: Ctx): string | null {
  const text = english.trim();
  for (const entry of entriesFor(ctx.en)) {
    const m = entry.re.exec(text);
    if (!m) continue;
    const target = ctx.dict[entry.key];
    if (!target) return null; // no translation for this sentence: keep English
    const values: Record<string, string> = {};
    let ok = true;
    entry.slots.forEach((name, i) => {
      const v = slotValue(name, m[i + 1], ctx);
      if (v === null) ok = false;
      else values[name] = v;
    });
    if (!ok) continue;
    return target.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
  }
  return null;
}
