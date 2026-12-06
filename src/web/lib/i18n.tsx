import {
  createContext,
  use,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { z } from "zod";
import { en as zodEn, ru as zodRu } from "zod/locales";
import { en, ru, type Messages } from "./messages";

export const locales = ["en", "ru"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
};

const dictionaries: Record<
  Locale,
  { messages: Messages; dateLocale: string; zod: typeof zodEn }
> = {
  en: { messages: en, dateLocale: "en-GB", zod: zodEn },
  ru: { messages: ru, dateLocale: "ru-RU", zod: zodRu },
};

const storageKey = "jobservatory.locale";

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

function initialLocale(): Locale {
  const stored = localStorage.getItem(storageKey);
  if (isLocale(stored)) return stored;
  const preferred = navigator.languages
    .map((tag) => tag.slice(0, 2).toLowerCase())
    .find(isLocale);
  return preferred ?? "en";
}

type I18n = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
  formatDateTime: (timestamp: number) => string;
};

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    const { messages, zod } = dictionaries[locale];
    const { localeError } = zod();
    z.config({
      localeError: (issue) =>
        issue.code === "too_small" &&
        issue.origin === "string" &&
        issue.minimum === 1
          ? messages.validation.required
          : localeError(issue),
    });
  }, [locale]);

  const value = useMemo<I18n>(() => {
    const { messages, dateLocale } = dictionaries[locale];
    const dateTime = new Intl.DateTimeFormat(dateLocale, {
      dateStyle: "short",
      timeStyle: "short",
    });
    return {
      locale,
      setLocale: (next) => {
        localStorage.setItem(storageKey, next);
        setLocale(next);
      },
      t: messages,
      formatDateTime: (timestamp) => dateTime.format(timestamp),
    };
  }, [locale]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  const i18n = use(I18nContext);
  if (!i18n) throw new Error("useI18n must be used inside I18nProvider");
  return i18n;
}
