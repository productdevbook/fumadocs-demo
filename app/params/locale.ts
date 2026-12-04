import { i18n } from "../lib/i18n.ts"

export function match(param: string): boolean {
  return param !== i18n.defaultLanguage && i18n.languages.some((language) => language === param)
}
