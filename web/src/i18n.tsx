// Translations. English is bundled and is the reference; Hindi and Marathi are loaded from
// /locales/{hi,mr}.json when chosen. A missing key falls back to English, never to a
// runtime machine translation. The officer console renders inside <EnglishOnly>.

import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import en from "../public/locales/en.json";
import { MONTH_NUMBERS_TO_KEYS, istParts } from "./format";
import { translateMessage } from "./msgcat";

export type Lang = "en" | "hi" | "mr";
export type Dict = Record<string, string>;

export const LANGUAGES: { code: Lang; native: string }[] = [
  { code: "en", native: "English" },
  { code: "hi", native: "हिन्दी" },
  { code: "mr", native: "मराठी" },
];

const EN: Dict = en as Dict;
const LANG_KEY = "verifyonce.lang";
const loaded: Partial<Record<Lang, Dict>> = { en: EN };

async function loadDict(lang: Lang): Promise<Dict> {
  const known = loaded[lang];
  if (known) return known;
  const response = await fetch(`/locales/${lang}.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Could not load ${lang}`);
  const dict = (await response.json()) as Dict;
  loaded[lang] = dict;
  return dict;
}

function savedLang(): Lang {
  try {
    const value = window.localStorage.getItem(LANG_KEY);
    return value === "hi" || value === "mr" ? value : "en";
  } catch {
    return "en";
  }
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

export interface I18n {
  /** The language this part of the page is shown in (English inside the officer console). */
  lang: Lang;
  /** The language the visitor chose for the site. */
  siteLang: Lang;
  setSiteLang: (lang: Lang) => void;
  switching: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** A backend sentence in this language, or the English original if it cannot be translated. */
  msg: (english: string | null | undefined) => { text: string; lang: Lang };
  dict: Dict;
}

function makeI18n(lang: Lang, dict: Dict, siteLang: Lang, setSiteLang: (l: Lang) => void, switching: boolean): I18n {
  const t = (key: string, vars?: Record<string, string | number>) => interpolate(dict[key] ?? EN[key] ?? key, vars);
  return {
    lang,
    siteLang,
    setSiteLang,
    switching,
    t,
    dict,
    msg: (english) => {
      const text = english ?? "";
      if (lang === "en" || !text) return { text, lang: "en" };
      const translated = translateMessage(text, { dict, en: EN });
      return translated === null ? { text, lang: "en" } : { text: translated, lang };
    },
  };
}

const I18nContext = createContext<I18n>(makeI18n("en", EN, "en", () => {}, false));

export function I18nProvider({ children }: { children: ReactNode }) {
  const [siteLang, setLangState] = useState<Lang>("en");
  const [dict, setDict] = useState<Dict>(EN);
  const [switching, setSwitching] = useState(false);

  const setSiteLang = useCallback((lang: Lang) => {
    setSwitching(true);
    loadDict(lang)
      .then((d) => {
        setDict(d);
        setLangState(lang);
        try {
          window.localStorage.setItem(LANG_KEY, lang);
        } catch {
          /* not remembered */
        }
      })
      .catch(() => {
        setDict(EN);
        setLangState("en");
      })
      .finally(() => setSwitching(false));
  }, []);

  useEffect(() => {
    const saved = savedLang();
    if (saved !== "en") setSiteLang(saved);
  }, [setSiteLang]);

  useEffect(() => {
    document.documentElement.lang = siteLang;
  }, [siteLang]);

  const value = useMemo(() => makeI18n(siteLang, dict, siteLang, setSiteLang, switching), [siteLang, dict, setSiteLang, switching]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

/** Content that stays in English whatever the site language (the officer console, audit history). */
export function EnglishOnly({ children, as = "div", className }: { children: ReactNode; as?: "div" | "section"; className?: string }) {
  const outer = useI18n();
  const value = useMemo(() => makeI18n("en", EN, outer.siteLang, outer.setSiteLang, outer.switching), [outer.siteLang, outer.setSiteLang, outer.switching]);
  const Tag = as;
  return (
    <I18nContext.Provider value={value}>
      <Tag lang="en" className={className}>
        {children}
      </Tag>
    </I18nContext.Provider>
  );
}

/**
 * A translated sentence with inline markup: <b>bold</b>, and <name>text</name> links where
 * `links` maps the name to a path. Tags cannot nest.
 */
export function T({ k, vars, links }: { k: string; vars?: Record<string, string | number>; links?: Record<string, string> }) {
  const { t } = useI18n();
  const text = t(k, vars);
  const parts: ReactNode[] = [];
  const re = /<(\w+)>(.*?)<\/\1>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const [, tag, inner] = m;
    if (tag === "b") parts.push(<strong key={m.index}>{inner}</strong>);
    else if (links?.[tag]) parts.push(<Link key={m.index} to={links[tag]}>{inner}</Link>);
    else parts.push(inner);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
}

/** A backend sentence, translated when possible; marked lang="en" when it stays English. */
export function Msg({ text }: { text: string | null | undefined }) {
  const { msg, lang } = useI18n();
  const out = msg(text);
  return out.lang !== lang ? <span lang="en">{out.text}</span> : <>{out.text}</>;
}

/** "This page is translated for the demonstration…", shown on translated pages only. */
export function TranslationNote() {
  const { lang, t } = useI18n();
  if (lang === "en") return null;
  return (
    <p className="mt-3 border-l-4 border-info-edge bg-info-bg px-3 py-2 text-sm text-ink" data-translation-note="">
      {t("i18n.note")}
      <span lang="en" className="block text-muted">
        {EN["i18n.note"]}
      </span>
    </p>
  );
}

// --- Dates in the page's language ---------------------------------------------------------

/** "28 Nov 2026, 4:37 pm IST" in English; month and am/pm from the language file otherwise. */
export function formatTimeIn(i: Pick<I18n, "t">, value: string | null | undefined): string {
  if (!value) return "—";
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  const p = istParts(date);
  return i.t("date.time", {
    day: Number(p.day),
    month: i.t(MONTH_NUMBERS_TO_KEYS[Number(p.month) - 1]),
    year: p.year,
    hour: Number(p.hour),
    minute: p.minute,
    period: i.t(p.dayPeriod.toLowerCase() === "am" ? "date.am" : "date.pm"),
  });
}

export function formatDateIn(i: Pick<I18n, "t">, isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return isoDate;
  return i.t("date.day", { day: Number(m[3]), month: i.t(MONTH_NUMBERS_TO_KEYS[Number(m[2]) - 1]), year: m[1] });
}

export const ENGLISH: Dict = EN;
