import { param, read, useData, useHead } from "@hamur/adapter-react"
import type { TOCItemType } from "fumadocs-core/toc"
import type { PageMeta } from "hamur/app"
import { useMemo } from "react"
import {
  BlogAuthors,
  BlogBackLink,
  BlogBody,
  BlogDate,
  BlogDescription,
  BlogHeader,
  BlogPage,
  BlogPostNav,
  BlogTags,
  BlogTitle,
} from "#app/components/blog/index.tsx"
import { toNode } from "#app/components/content.tsx"
import { getBlogPost } from "#server"
import { blogHead } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export const reads = { page: read(getBlogPost, { slug: param("slug") }) }

export default function Page() {
  const { post, newer, older, ogImage, toc, body } = useData(reads).page
  useHead(
    blogHead({
      title: post.title,
      description: post.description ?? "The library for building documentation sites",
      path: post.url,
      image: ogImage,
    }),
  )
  const content = useMemo(
    () => ({ toc: toNode(toc) as unknown as TOCItemType[], body: toNode(body) }),
    [toc, body],
  )

  return (
    <BlogPage key={post.url} toc={content.toc}>
      <BlogHeader>
        <BlogBackLink href="/blog" />
        <BlogTitle>{post.title}</BlogTitle>
        <BlogDescription>{post.description}</BlogDescription>
        <BlogAuthors authors={post.authors} />
        <div className="flex w-full flex-row flex-wrap items-center gap-2">
          <BlogTags tags={post.tags} />
          {post.date && (
            <BlogDate date={post.date} className="ms-auto text-sm text-fd-muted-foreground" />
          )}
        </div>
      </BlogHeader>
      <BlogBody>{content.body}</BlogBody>
      <BlogPostNav newer={newer} older={older} />
    </BlogPage>
  )
}
