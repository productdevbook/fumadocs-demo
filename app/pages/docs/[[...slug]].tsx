import { param, read, useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { DocsPage } from "#app/components/docs-page.tsx"
import { getPage } from "#server"

export const meta = { layout: "docs" } satisfies PageMeta

export const reads = {
  page: read(getPage, { language: "en", slug: param("...slug?") }),
}

export default function Page() {
  return <DocsPage page={useData(reads).page} />
}
