import { aiChatTranslations } from "@fumadocs/ai-chat/i18n"
import { asyncapiTranslations } from "@fumadocs/asyncapi/i18n"
import { graphqlTranslations } from "@fumadocs/graphql/i18n"
import { ja } from "@fumadocs/language/ja"
import { zhTW } from "@fumadocs/language/zh-tw"
import { storyTranslations } from "@fumadocs/story/i18n"
import { openapiTranslations } from "fumadocs-openapi/i18n"
import { i18nProvider, uiTranslations } from "fumadocs-ui/i18n"
import { i18n } from "./i18n"

const translations = i18n
  .translations()
  .extend(uiTranslations())
  .extend(openapiTranslations())
  .extend(asyncapiTranslations())
  .extend(graphqlTranslations())
  .extend(storyTranslations())
  .extend(aiChatTranslations())
  .preset("zh-TW", zhTW())
  .preset("ja", ja())

/** the `i18n` prop of `<RootProvider />` */
export function getTranslations(language: string) {
  return i18nProvider(translations, language)
}
