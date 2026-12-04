import type { LoadHead } from "hamur/app"
import { blogHead } from "#app/lib/blog.ts"
import { getBlogPost } from "#server"
import type { Route } from "./+types/[slug]"

export const load = (({ params }) => getBlogPost({ slug: params.slug })) satisfies Route.Load

export const head = (({ data }) =>
  blogHead({
    title: data.post.title,
    description: data.post.description ?? "The library for building documentation sites",
    path: data.post.url,
    image: data.ogImage,
  })) satisfies LoadHead<typeof load>
