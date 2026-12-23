import { read, useData, useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { useMemo } from "react"
import { toNode } from "#app/components/content.tsx"
import { getBlogTest } from "#server"
import { blogHead } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export const reads = { body: read(getBlogTest) }

export default function Page() {
  const data = useData(reads).body
  useHead(blogHead({ description: "A page under the home layout", path: "/blog/test" }))
  const body = useMemo(() => toNode(data), [data])

  return (
    <main className="w-full max-w-[1400px] mx-auto px-4 py-12">
      <article className="prose">{body}</article>
    </main>
  )
}
