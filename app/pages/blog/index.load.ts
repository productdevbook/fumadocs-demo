import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getBlog } from "#server"

export const load = () => getBlog()

export const head = (() =>
  blogHead({
    description: "Latest announcements of Fumadocs.",
    path: "/blog",
  })) satisfies LoadHead<typeof load>
