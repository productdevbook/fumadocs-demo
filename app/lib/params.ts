import { i18n, type Language } from "./i18n.ts"

/** the language of route params, pages of the default language have none */
export function languageOf(params: { lang?: unknown }): Language {
  return i18n.languages.find((language) => language === params.lang) ?? i18n.defaultLanguage
}
