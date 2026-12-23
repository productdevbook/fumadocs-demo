import { read, useData } from "@hamur/adapter-react"
import type { ReactNode } from "react"
import { DocsLayout } from "#app/components/layouts/docs.tsx"
import { getTree } from "#server"

export const reads = { tree: read(getTree, { language: "en" }) }

export default function Layout({ children }: { children?: ReactNode }) {
  return <DocsLayout data={useData(reads).tree}>{children}</DocsLayout>
}
