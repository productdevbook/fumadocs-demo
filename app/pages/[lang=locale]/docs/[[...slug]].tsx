import { param, read, useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { DocsPage } from "#app/components/docs-page.tsx"
import type { Language } from "#app/lib/i18n.ts"
import { getPage } from "#server"

export const meta = { layout: "docs-locale" } satisfies PageMeta

export const reads = {
  page: read(getPage, { language: param<Language>("lang"), slug: param("...slug?") }),
}

export default function Page() {
  return <DocsPage page={useData(reads).page} />
}
