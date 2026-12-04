import type { HeadInput } from "hamur/app"
import type { SerializedNode } from "./content.ts"

const original = "https://www.fumadocs.dev"

export interface BlogAuthorData {
  name: string
  title?: string
  url?: string
  image?: string
}

export interface BlogTagData {
  name: string
  slug: string
  url: string
}

/** a post of `build/blog.ts`, its date is text once it was JSON */
export interface BlogPostData {
  url: string
  title: string
  description?: string
  date?: Date | string
  image?: string
  tags: BlogTagData[]
  authors: BlogAuthorData[]
}

export interface BlogIndexData {
  posts: BlogPostData[]
  tags: (BlogTagData & { count: number })[]
}

export interface BlogTagPageData {
  tag: BlogTagData
  posts: BlogPostData[]
}

export interface BlogPostPageData {
  post: BlogPostData
  newer?: BlogPostData
  older?: BlogPostData
  /** the Open Graph image of the original, a path of its site */
  ogImage?: string
  toc: SerializedNode
  body: SerializedNode
}

export interface ChangelogEntryData {
  id: string
  title: string
  date: string
  versions?: { name: string; version: string }[]
  url?: string
  body?: SerializedNode
}

export interface ChangelogPageData {
  page: number
  entries: ChangelogEntryData[]
  newer?: string
  older?: string
}

interface BlogHead {
  /** the pages without one are titled by the site name only */
  title?: string
  description: string
  path: string
  /** a path of the original site, or its banner */
  image?: string
}

/** canonical URLs are those of the original page */
export function blogHead({ title, description, path, image = "/banner.png" }: BlogHead): HeadInput {
  const url = `${original}${path}`
  const name = title ?? "Fumadocs"

  return {
    title: name,
    ...(title === undefined && { titleTemplate: "%s" }),
    link: [
      { rel: "canonical", href: url },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Fumadocs Blog",
        href: "/blog/rss.xml",
      },
    ],
    meta: [
      { name: "description", content: description },
      { property: "og:title", content: name },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: `${original}${image}` },
      { name: "twitter:creator", content: "@fuma_nama" },
      { name: "twitter:title", content: name },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: `${original}${image}` },
    ],
  }
}
