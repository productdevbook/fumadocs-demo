import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getChangelog } from "#server"
import type { Route } from "./+types/[[page]]"

export const load = (({ params }) => getChangelog({ page: params.page })) satisfies Route.Load

export const head = (() =>
  blogHead({
    title: "Changelog",
    description: "The latest releases of Fumadocs",
    path: "/changelog",
  })) satisfies LoadHead<typeof load>
