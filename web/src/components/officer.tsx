import { useId, useState, type ReactNode } from "react";
import { api, demoPin } from "../api";
import { EnglishOnly, useI18n } from "../i18n";
import { useSystem } from "./status";
import { Alert, Icon, IconTile, Req, cx, errorText } from "./ui";

const NAME_KEY = "verifyonce.officerName";

/** The officer console is English only, whatever language the visitor chose. */
export function OfficerScope({ children }: { children: ReactNode }) {
  const { lang, t } = useI18n();
  return (
    <>
      {lang !== "en" ? (
        <p className="border-b border-info-edge bg-info-bg" data-officer-english-note="">
          <span className="wrap block py-2 text-sm text-ink">{t("i18n.officerEnglish")}</span>
        </p>
      ) : null}
      <EnglishOnly>{children}</EnglishOnly>
    </>
  );
}

export function useOfficerName(): [string, (name: string) => void] {
  const [name, setName] = useState(() => {
    try {
      return window.localStorage.getItem(NAME_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const save = (value: string) => {
    setName(value);
    try {
      window.localStorage.setItem(NAME_KEY, value);
    } catch {
      /* not remembered */
    }
  };
  return [name, save];
}

/** Officer name (and, on the public demo, the demo PIN) used for every officer action. */
export function OfficerIdentity({ name, onName, stacked = false }: { name: string; onName: (v: string) => void; stacked?: boolean }) {
  const { status } = useSystem();
  const [pin, setPin] = useState(demoPin.get());
  const [pinState, setPinState] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const ids = { name: useId(), pin: useId() };

  const checkPin = async () => {
    demoPin.set(pin.trim());
    try {
      await api.checkPin();
      setPinState({ tone: "success", text: "PIN accepted for this browser tab." });
    } catch (exc) {
      setPinState({ tone: "error", text: errorText(exc) });
    }
  };

  return (
    <section className="panel" aria-labelledby="officer-identity">
      <div className="panel-head flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <IconTile name="person" size="sm" />
          <h2 id="officer-identity" className="text-lg font-bold text-heading">
            Officer details
          </h2>
        </div>
        {name.trim() ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok">
            <Icon name="check" className="h-3.5 w-3.5" />
            Acting as {name.trim()}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-warn">
            <Icon name="alert" className="h-3.5 w-3.5" />
            Name needed to act
          </span>
        )}
      </div>
      <div className={cx("panel-body grid gap-5", !stacked && "sm:grid-cols-2")}>
        <div>
          <label htmlFor={ids.name} className="field-label">
            Officer name
            <Req />
          </label>
          <input
            id={ids.name}
            className="input"
            value={name}
            placeholder="Demo Officer"
            autoComplete="off"
            aria-describedby={`${ids.name}-hint`}
            onChange={(e) => onName(e.target.value)}
          />
          <span id={`${ids.name}-hint`} className="hint">
            Recorded on every officer action. This demo has no login.
          </span>
        </div>
        {status?.officer_pin_required ? (
          <div>
            {status.officer_actions_enabled ? (
              <>
                <label htmlFor={ids.pin} className="field-label">
                  Demo PIN
                  <Req />
                </label>
                <div className="flex gap-2">
                  <input
                    id={ids.pin}
                    type="password"
                    className="input"
                    value={pin}
                    autoComplete="off"
                    aria-describedby={`${ids.pin}-hint`}
                    onChange={(e) => {
                      setPin(e.target.value);
                      setPinState(null);
                    }}
                  />
                  <button type="button" className="btn btn-secondary shrink-0" onClick={() => void checkPin()}>
                    Use PIN
                  </button>
                </div>
                <span id={`${ids.pin}-hint`} className="hint">
                  Officer actions on the public demo need the PIN. Viewing does not.
                </span>
                {pinState ? (
                  <div className="mt-2">
                    <Alert tone={pinState.tone}>{pinState.text}</Alert>
                  </div>
                ) : null}
              </>
            ) : (
              <Alert tone="warning" title="Officer actions are off">
                This public demo has no PIN set, so cases can be viewed but not decided.
              </Alert>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
