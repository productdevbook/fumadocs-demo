import { read, useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { useMemo } from "react"
import { toNode } from "#app/components/content.tsx"
import { getStoryDemo } from "#server"

export const meta = { rules: { prerender: true } } satisfies PageMeta

export const reads = { story: read(getStoryDemo) }

export default function Page() {
  const data = useData(reads).story
  return useMemo(() => toNode(data), [data])
}
