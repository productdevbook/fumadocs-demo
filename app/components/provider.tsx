import { Tooltip } from "@base-ui/react/tooltip"
import { useRoute } from "@hamur/adapter-react"
import { HamurProvider } from "@hamur/fumadocs"
import type { Framework } from "fumadocs-core/framework"
import { Banner } from "fumadocs-ui/components/banner"
import { RootProvider } from "fumadocs-ui/provider/base"
import { lazy, type ReactNode, useMemo } from "react"
import { i18n } from "#app/lib/i18n.ts"
import { getTranslations } from "#app/lib/translations.ts"
import { Image } from "./image"

const SearchDialog = lazy(() => import("#app/components/layouts/search.tsx"))

const inject = `
const urlParams = new URLSearchParams(window.location.search);
const uwuParam = urlParams.get("uwu");

if (typeof uwuParam === 'string') {
    localStorage.setItem('uwu', uwuParam);
}

const item = localStorage.getItem('uwu')

if (item === 'true') {
    document.documentElement.classList.add("uwu")
}
`

/** the language of the URL, pages of the default language have no prefix */
export function useLanguage(): string {
  const { lang } = useRoute().params
  return typeof lang === "string" ? lang : i18n.defaultLanguage
}

export function Provider({ children }: { children: ReactNode }) {
  const language = useLanguage()
  // pages shown in the frames of stories
  const isFrame = useRoute().path.startsWith("/story/")
  const translations = useMemo(() => getTranslations(language), [language])

  return (
    <HamurProvider Image={Image as Framework["Image"]}>
      <RootProvider i18n={translations} search={{ SearchDialog }}>
        <Tooltip.Provider>
          <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: inject }} />
          {!isFrame && (
            <Banner height="2.25rem" className="text-xs sm:text-sm">
              <span>
                Fumadocs rebuilt on{" "}
                <a href="https://hamur.dev" className="underline underline-offset-2">
                  Hamur
                </a>
                , the original is{" "}
                <a href="https://www.fumadocs.dev" className="underline underline-offset-2">
                  fumadocs.dev
                </a>
              </span>
            </Banner>
          )}
          {children}
        </Tooltip.Provider>
      </RootProvider>
    </HamurProvider>
  )
}
