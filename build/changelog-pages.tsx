import path from "node:path"
import { createMarkdownRenderer } from "fumadocs-core/content/md"
import { rehypeCode } from "fumadocs-core/mdx-plugins/rehype-code"
import { remarkGfm } from "fumadocs-core/mdx-plugins/remark-gfm"
import defaultMdxComponents from "fumadocs-ui/mdx"
import type { ComponentProps } from "react"
import type { ChangelogEntryData, ChangelogPageData } from "#app/lib/blog.ts"
import releases from "../content/changelog.json"
import { serialize } from "./serialize"

const perPage = 30

const { MarkdownServer } = createMarkdownRenderer({
  remarkPlugins: [remarkGfm],
  // `tab` wraps code blocks in MDX elements, which Markdown can't render
  rehypePlugins: [[rehypeCode, { fallbackLanguage: "plaintext", tab: false }]],
})

const mdxComponents = {
  ...defaultMdxComponents,
  img: "img" as const,
}

export function renderMarkdown(
  content: string,
  at: string,
  components: ComponentProps<typeof MarkdownServer>["components"] = mdxComponents,
) {
  return serialize(<MarkdownServer components={components}>{content}</MarkdownServer>, at)
}

/** like `githubReleases()` reads the version of a release */
function parseVersion(text: string) {
  const match = /^(\S+)@(\d\S*)$/.exec(text)
  if (match) return { name: match[1], version: match[2] }
}

const pageUrl = (page: number) => (page === 1 ? "/changelog" : `/changelog/${page}`)

/**
 * The releases of the original repository in `<out>/changelog`, a file for each page of the original.
 * `content/changelog.json` is a snapshot of the GitHub API: it lists only the newest 1000 releases and allows 60 requests an hour without a token.
 */
export async function writeChangelog(out: string): Promise<string[]> {
  const pages = Math.ceil(releases.length / perPage)
  const urls: string[] = []

  for (let page = 1; page <= pages; page++) {
    const entries: ChangelogEntryData[] = await Promise.all(
      releases.slice((page - 1) * perPage, page * perPage).map(async (release) => {
        const version = parseVersion(release.title) ?? parseVersion(release.id)
        return {
          id: release.id,
          title: release.title,
          date: release.date,
          versions: version && [version],
          url: release.url,
          body: release.content
            ? await renderMarkdown(release.content, `release ${release.id}`)
            : undefined,
        }
      }),
    )

    const data: ChangelogPageData = {
      page,
      entries,
      newer: page > 1 ? pageUrl(page - 1) : undefined,
      older: page < pages ? pageUrl(page + 1) : undefined,
    }
    await Bun.write(path.join(out, "changelog", `${page}.json`), JSON.stringify(data))
    urls.push(pageUrl(page))
  }
  return urls
}
