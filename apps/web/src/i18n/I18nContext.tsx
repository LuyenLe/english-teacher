import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LOCALE, translate, type Locale, type StringKey } from "./strings";

interface I18n {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: StringKey) => string;
}

const Ctx = createContext<I18n>({ locale: DEFAULT_LOCALE, setLocale: () => {}, t: (k) => translate(DEFAULT_LOCALE, k) });

export function I18nProvider({ children, initial = DEFAULT_LOCALE }: { children: ReactNode; initial?: Locale }) {
  const [locale, setLocale] = useState<Locale>(initial);
  // TU-07 (TU-03 m-2): keep <html lang> in step with the UI locale.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const value = useMemo<I18n>(() => ({ locale, setLocale, t: (k) => translate(locale, k) }), [locale]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
