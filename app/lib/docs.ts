import type { HeadInput } from "hamur/app"
import type { PageData } from "./content.ts"
import { i18n } from "./i18n.ts"
import { getImageUrl, siteUrl } from "./site.ts"

const original = "https://www.fumadocs.dev"

/** canonical URLs are those of the original page */
export function pageHead(page: PageData): HeadInput {
  const description = page.description ?? "The library for building documentation sites"
  const image = siteUrl + getImageUrl(page.url)

  return {
    title: page.title,
    link: [
      { rel: "canonical", href: `${original}${page.url}` },
      ...i18n.languages.flatMap((language) =>
        page.languages[language]
          ? [{ rel: "alternate", hreflang: language, href: page.languages[language] }]
          : [],
      ),
      ...(page.type === "docs"
        ? [{ rel: "alternate", type: "text/markdown", href: `${page.url}.md` }]
        : []),
    ],
    meta: [
      { name: "description", content: description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: description },
      { property: "og:url", content: `${original}${page.url}` },
      { property: "og:image", content: image },
      { name: "twitter:title", content: page.title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
  }
}
