import path from "node:path"
import type { BlogIndexData, BlogPostData, BlogPostPageData } from "#app/lib/blog.ts"
import { MarkdownLayer } from "../content/blog/v16-17/layer"
import { PerfChart } from "../content/blog/v16-17/perf"
import { Pipeline } from "../content/blog/v16-17/pipeline"
import { RenderToMarkdown } from "../content/blog/v16-17/render"
import { TableRecords } from "../content/blog/v16-17/search"
import { findPost, getPosts, getTags } from "./blog"
import { renderMarkdown } from "./changelog-pages"
import { getMDXComponents } from "./mdx"
import { name, serialize } from "./serialize"
import { blogAuthors, blogLoader } from "./source"

name(MarkdownLayer, "MarkdownLayer")
name(Pipeline, "Pipeline")
name(RenderToMarkdown, "RenderToMarkdown")
name(TableRecords, "TableRecords")
name(PerfChart, "PerfChart")

const baseUrl = "https://fumadocs.dev"

const escapeXml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function rss(posts: ReturnType<typeof getPosts>) {
  const items = posts
    .filter((post) => post.date)
    .map(
      (post) => `<item>
<title><![CDATA[${post.title}]]></title>
<link>${baseUrl}${post.url}</link>
<guid>${baseUrl}${post.url}</guid>
<pubDate>${post.date?.toUTCString()}</pubDate>
${post.description ? `<description><![CDATA[${post.description}]]></description>\n` : ""}${post.authors.map((author) => `<author>${escapeXml(author.name)}</author>`).join("\n")}
</item>`,
    )

  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Fumadocs Blog</title>
<link>${baseUrl}/blog</link>
<description>Fumadocs Blog</description>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
<docs>http://blogs.law.harvard.edu/tech/rss</docs>
<generator>Hamur</generator>
<language>en</language>
<image>
<title>Fumadocs Blog</title>
<url>${baseUrl}/banner.png</url>
<link>${baseUrl}/blog</link>
</image>
<copyright>All rights reserved 2025, Fuma Nama</copyright>
${items.join("\n")}
</channel>
</rss>`
}

/** the blog as data in `<out>/blog`: the posts, one file for each, the RSS feed, and the URLs of its pages */
export async function writeBlog(out: string): Promise<string[]> {
  const write = (file: string, data: unknown) =>
    Bun.write(path.join(out, "blog", file), typeof data === "string" ? data : JSON.stringify(data))

  const posts = getPosts(blogLoader.getPages(), blogAuthors)
  const index = {
    posts,
    tags: getTags(posts),
  } as unknown as BlogIndexData
  await write("index.json", index)
  await write("rss.xml", rss(posts))
  await write(
    "test.json",
    await renderMarkdown(await Bun.file("content/blog-test.md").text(), "blog test", {}),
  )

  for (const page of blogLoader.getPages()) {
    const found = findPost(posts, page.url)
    if (!found) continue
    const { body: Mdx, toc } = await page.data.load()
    const data: BlogPostPageData = {
      post: found.post as unknown as BlogPostData,
      newer: found.newer as unknown as BlogPostData,
      older: found.older as unknown as BlogPostData,
      ogImage: page.data.ogImage,
      toc: await serialize(toc, `${page.url} toc`),
      body: await serialize(<Mdx components={getMDXComponents()} />, page.url),
    }
    await write(`posts/${page.slugs[0]}.json`, data)
  }

  return [
    "/blog",
    "/blog/tags",
    ...index.tags.map((tag) => tag.url),
    ...posts.map((post) => post.url),
  ]
}
