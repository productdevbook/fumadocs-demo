import { useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { useMemo } from "react"
import { toNode } from "#app/components/content.tsx"
import type { SerializedNode } from "#app/lib/content.ts"

export const meta = { layout: "home" } satisfies PageMeta

export default function Page() {
  const data = useData<SerializedNode>()
  const body = useMemo(() => toNode(data), [data])

  return (
    <main className="w-full max-w-[1400px] mx-auto px-4 py-12">
      <article className="prose">{body}</article>
    </main>
  )
}
