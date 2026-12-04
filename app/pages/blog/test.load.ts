import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getBlogTest } from "#server"

export const load = () => getBlogTest()

export const head = (() =>
  blogHead({
    description: "A page under the home layout",
    path: "/blog/test",
  })) satisfies LoadHead<typeof load>
