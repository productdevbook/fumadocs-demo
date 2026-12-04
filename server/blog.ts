import { defineHandler, notFound } from "hamur/server"
import { z } from "zod"
import type {
  BlogIndexData,
  BlogPostPageData,
  BlogTagPageData,
  ChangelogPageData,
} from "#app/lib/blog.ts"
import { readDocsFile } from "./files.ts"

export const getBlog = defineHandler({
  method: "GET",
  async handler(_, { event }): Promise<BlogIndexData> {
    const file = await readDocsFile(event, "blog/index.json")
    return file ? file.json() : notFound()
  },
})

export const getBlogTag = defineHandler({
  method: "GET",
  input: z.object({ tag: z.string() }),
  async handler({ tag }, { event }): Promise<BlogTagPageData> {
    const file = await readDocsFile(event, "blog/index.json")
    if (!file) notFound()

    const { posts } = (await file.json()) as BlogIndexData
    const tagged = posts.filter((post) => post.tags.some((item) => item.slug === tag))
    const found = tagged[0]?.tags.find((item) => item.slug === tag)
    return found ? { tag: found, posts: tagged } : notFound()
  },
})

export const getBlogPost = defineHandler({
  method: "GET",
  input: z.object({ slug: z.string() }),
  async handler({ slug }, { event }): Promise<BlogPostPageData> {
    const file = await readDocsFile(event, `blog/posts/${encodeURIComponent(slug)}.json`)
    return file ? file.json() : notFound()
  },
})

export const getChangelog = defineHandler({
  method: "GET",
  input: z.object({ page: z.string().optional() }),
  async handler({ page }, { event }): Promise<ChangelogPageData> {
    const number = page === undefined ? 1 : Number(page)
    if (!Number.isInteger(number) || number < 1) notFound()

    const file = await readDocsFile(event, `changelog/${number}.json`)
    return file ? file.json() : notFound()
  },
})

export const blogFeed = defineHandler({
  route: "/blog/rss.xml",
  method: "GET",
  raw: true,
  async handler(_, { event }) {
    const file = await readDocsFile(event, "blog/rss.xml")
    if (!file) notFound()
    return new Response(file.body, { headers: { "content-type": "application/rss+xml" } })
  },
})

export const getBlogTest = defineHandler({
  method: "GET",
  async handler(_, { event }): Promise<unknown> {
    const file = await readDocsFile(event, "blog/test.json")
    return file ? file.json() : notFound()
  },
})
