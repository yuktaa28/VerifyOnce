// Display preferences from the utility bar: text size and high contrast.
// Applied to <html> so every rem-based size and every colour token follows.

export const TEXT_SIZES = [87.5, 100, 112.5, 125] as const;
export const DEFAULT_TEXT_INDEX = 1;
const SIZE_KEY = "verifyonce.textSize";
const CONTRAST_KEY = "verifyonce.contrast";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* not remembered: still applied for this page view */
  }
}

export function savedTextIndex(): number {
  const raw = read(SIZE_KEY);
  if (raw === null || raw.trim() === "") return DEFAULT_TEXT_INDEX;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n < TEXT_SIZES.length ? n : DEFAULT_TEXT_INDEX;
}

export function applyTextIndex(index: number): void {
  document.documentElement.style.fontSize = `${TEXT_SIZES[index]}%`;
  document.documentElement.dataset.textSize = String(TEXT_SIZES[index]);
  write(SIZE_KEY, String(index));
}

export function savedHighContrast(): boolean {
  return read(CONTRAST_KEY) === "high";
}

export function applyHighContrast(on: boolean): void {
  if (on) document.documentElement.dataset.contrast = "high";
  else delete document.documentElement.dataset.contrast;
  write(CONTRAST_KEY, on ? "high" : "normal");
}

/** Called once before the first render, so a saved preference shows without a flash. */
export function applySavedPrefs(): void {
  applyTextIndex(savedTextIndex());
  applyHighContrast(savedHighContrast());
}
