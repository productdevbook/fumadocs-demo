import { param, read, useData, useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import {
  BlogBackLink,
  BlogCards,
  BlogDescription,
  BlogHeader,
  BlogTitle,
} from "#app/components/blog/index.tsx"
import { getBlogTag } from "#server"
import { blogHead } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export const reads = { page: read(getBlogTag, { tag: param("tag") }) }

export default function Page() {
  const { tag, posts } = useData(reads).page
  useHead(
    blogHead({
      title: `${tag.name} - Blog`,
      description: `Posts tagged ${tag.name} on Fumadocs Blog`,
      path: tag.url,
    }),
  )

  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-4 py-12">
      <BlogHeader>
        <BlogBackLink href="/blog/tags">All Tags</BlogBackLink>
        <BlogTitle>{tag.name}</BlogTitle>
        <BlogDescription>{posts.length} matching posts.</BlogDescription>
      </BlogHeader>
      <BlogCards posts={posts} />
    </div>
  )
}
