import { useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { toNode } from "#app/components/content.tsx"
import { components } from "#app/landing/components.ts"
import "katex/dist/katex.min.css"

export const meta = { layout: "landing", rules: { prerender: true } } satisfies PageMeta

export default function Page() {
  const { body } = useData<{ body: unknown }>()
  return toNode(body, components)
}
