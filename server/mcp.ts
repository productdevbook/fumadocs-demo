import { defineHandler, notFound } from "hamur/server"
import { z } from "zod"
import { defaultFramework } from "#app/lib/framework.ts"
import { i18n } from "#app/lib/i18n.ts"
import { readDocsFile, readPublicFile } from "./files.ts"
import { searchPages } from "./search.ts"

const listPages = defineHandler({
  method: "GET",
  meta: { summary: "List Pages", description: "List all docs pages with their pathnames (URLs)" },
  async handler(_: undefined, { event }) {
    const file = await readDocsFile(event, "pages.txt")
    return file ? file.text() : notFound()
  },
})

const getPageText = defineHandler({
  method: "GET",
  meta: {
    summary: "Get Page",
    description: "Get the Markdown content of a docs page by its pathname (URL)",
  },
  input: z.object({ url: z.string() }),
  async handler({ url }, { event }) {
    const pathname = url.replace(/[?#].*$/, "").replace(/\.md$|\/$/, "")
    const file = pathname.startsWith("/") && (await readPublicFile(event, `${pathname}.md`))
    return file ? file.text() : notFound(`page not found: ${url}`)
  },
})

const searchTool = defineHandler({
  method: "GET",
  meta: { summary: "Search Docs", description: "Search docs pages with a query" },
  input: z.object({ query: z.string(), locale: z.enum(i18n.languages).optional() }),
  handler: ({ query, locale = i18n.defaultLanguage }, { event }) =>
    // the frameworks have the same pages, like in `llms.txt`
    searchPages(event, locale, query, [defaultFramework]),
})

/** the original also has tools to ask an AI and to send feedback, which need its keys */
export const mcp = defineHandler({
  route: "/api/mcp",
  mcp: {
    instructions: "Search and read the Fumadocs docs.",
    tools: { list_pages: listPages, get_page: getPageText, search: searchTool },
  },
})
