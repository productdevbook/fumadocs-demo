import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getBlogTag } from "#server"
import type { Route } from "./+types/[tag]"

export const load = (({ params }) => getBlogTag({ tag: params.tag })) satisfies Route.Load

export const head = (({ data }) =>
  blogHead({
    title: `${data.tag.name} - Blog`,
    description: `Posts tagged ${data.tag.name} on Fumadocs Blog`,
    path: data.tag.url,
  })) satisfies LoadHead<typeof load>
