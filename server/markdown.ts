import { isMarkdownPreferred } from "fumadocs-core/negotiation"
import type { Stage } from "hamur/pipeline"
import { readPublicFile } from "./files.ts"

const docsPage = /^(?:\/[^/]+)?\/docs(?:\/.+)?$/

/** the Markdown file of a path */
function markdownOf(pathname: string) {
  if (pathname === "/") return "/index.md"
  if (pathname === "/showcase" || docsPage.test(pathname)) return `${pathname}.md`
}

/**
 * `proxy.ts` of the original: a page answers with its Markdown when the client prefers that, and `.mdx` is another name
 * of the `.md` file. It runs before the static files, which have the HTML of the page.
 */
export const markdown: Stage = async (request, { event }, next) => {
  const { pathname } = new URL(request.url)
  const isFile = pathname.endsWith(".mdx")
  if (request.method !== "GET" && request.method !== "HEAD") return next()
  if (!isFile && (/\.\w+$/.test(pathname) || !isMarkdownPreferred(request))) return next()

  const path = markdownOf(pathname.replace(/\.mdx$|(?<=.)\/$/, ""))
  const file = path && (await readPublicFile(event, path))
  if (!file) return next()
  return new Response(file.body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-robots-tag": "noindex",
      // this URL has two representations, selected by `Accept`
      ...(!isFile && { vary: "Accept" }),
    },
  })
}
