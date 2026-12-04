import { useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { useMemo } from "react"
import { toNode } from "#app/components/content.tsx"

export const meta = { rules: { prerender: true } } satisfies PageMeta

export default function Page() {
  const data = useData()
  return useMemo(() => toNode(data), [data])
}
