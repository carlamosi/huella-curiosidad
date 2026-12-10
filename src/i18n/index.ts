import es from './es.json';
import en from './en.json';

export const locales = { es, en } as const;
export type Locale = keyof typeof locales;
export type Messages = typeof es;

export function getMessages(locale: string | undefined): Messages {
  return locales[(locale === 'en' ? 'en' : 'es') as Locale];
}
