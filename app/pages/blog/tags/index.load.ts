import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getBlog } from "#server"

export const load = () => getBlog()

export const head = (() =>
  blogHead({
    title: "Blog Tags",
    description: "All tags of Fumadocs Blog",
    path: "/blog/tags",
  })) satisfies LoadHead<typeof load>
