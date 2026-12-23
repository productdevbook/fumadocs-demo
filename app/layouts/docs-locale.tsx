import { param, read, useData } from "@hamur/adapter-react"
import type { ReactNode } from "react"
import { DocsLayout } from "#app/components/layouts/docs.tsx"
import type { Language } from "#app/lib/i18n.ts"
import { getTree } from "#server"

export const reads = { tree: read(getTree, { language: param<Language>("lang") }) }

export default function Layout({ children }: { children?: ReactNode }) {
  return <DocsLayout data={useData(reads).tree}>{children}</DocsLayout>
}
