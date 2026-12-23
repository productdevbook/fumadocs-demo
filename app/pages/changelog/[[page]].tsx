import { param, read, useData, useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { ChangelogPagination, ChangelogTimeline } from "#app/components/changelog.tsx"
import { getChangelog } from "#server"
import { blogHead } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export const reads = { changelog: read(getChangelog, { page: param("page?") }) }

export default function Page() {
  const { entries, newer, older } = useData(reads).changelog
  useHead(
    blogHead({
      title: "Changelog",
      description: "The latest releases of Fumadocs",
      path: "/changelog",
    }),
  )

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-12">
      <h1 className="mb-2 text-3xl font-semibold">Changelog</h1>
      <p className="mb-4 text-fd-muted-foreground">The latest releases of Fumadocs.</p>
      <ChangelogTimeline entries={entries} />
      <ChangelogPagination newer={newer} older={older} className="mt-10" />
    </div>
  )
}
