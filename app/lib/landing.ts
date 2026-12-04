import type { HeadInput } from "hamur/app"

const original = "https://www.fumadocs.dev"

/** canonical URLs are those of the original page */
export function landingHead(page: {
  title: string
  description: string
  path: string
  markdown: string
}): HeadInput {
  const { title, description } = page
  const image = `${original}/banner.png`

  return {
    link: [
      { rel: "canonical", href: `${original}${page.path}` },
      {
        rel: "alternate",
        type: "application/rss+xml",
        href: "https://fumadocs.dev/blog/rss.xml",
        title: "Fumadocs Blog",
      },
      { rel: "alternate", type: "text/markdown", href: page.markdown },
    ],
    meta: [
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: `${original}${page.path}` },
      { property: "og:image", content: image },
      { name: "twitter:creator", content: "@fuma_nama" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
  }
}
