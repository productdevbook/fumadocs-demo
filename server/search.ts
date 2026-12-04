import Search, { type Document, type DocumentData } from "flexsearch"
import type { SortedResult } from "fumadocs-core/search"
import type { HamurEvent } from "hamur/server"
import { defineHandler, notFound } from "hamur/server"
import { i18n } from "#app/lib/i18n.ts"
import { readDocsFile } from "./files.ts"

interface Entry {
  id: string
  content: string
  page_id: string
  type: "page" | "heading" | "text"
  breadcrumbs?: string[]
  tags: string[]
  url: string
  table?: string
}

interface Index {
  document: Document<Entry & DocumentData>
  pages: Map<string, Entry>
}

const indexes = new Map<string, Index>()

/** the index that `fumadocs-core/search/flexsearch` exported at build time */
async function loadIndex(event: HamurEvent, language: string): Promise<Index> {
  const file = await readDocsFile(event, `${language}/search.json`)
  if (!file) notFound()
  const data: Record<string, string> = await file.json()
  const document = new Search.Document<Entry & DocumentData>({
    tokenize: "full",
    ...(language !== i18n.defaultLanguage && { encoder: Search.Charset.CJK }),
    document: { id: "id", index: ["content"], tag: ["tags"], store: true },
  })
  for (const [key, value] of Object.entries(data)) document.import(key, value)

  const pages = new Map<string, Entry>()
  for (let key = 0; ; key++) {
    const entry = document.get(key) as Entry | null
    if (!entry) break
    if (entry.type === "page") pages.set(entry.id, entry)
  }
  return { document, pages }
}

/** the results of a query, as the search server of `fumadocs-core` sorts them */
function search({ document, pages }: Index, query: string, tag?: string[], limit = 60) {
  // `searchAsync` counts on a timer that outlives its request, which a Worker never runs
  const [found] = document.search(query, {
    index: "content",
    limit,
    // the types of flexsearch take one tag, it also takes several
    tag: tag ? ({ tags: tag } as unknown as Record<string, string>) : undefined,
  })
  const groups = new Map<string, Entry[]>()
  for (const key of found?.result ?? []) {
    const entry = document.get(key as number) as Entry | null
    if (!entry) continue
    const group = groups.get(entry.page_id) ?? []
    groups.set(entry.page_id, group)
    if (entry.type !== "page") group.push(entry)
  }

  const results: SortedResult[] = []
  for (const [id, entries] of groups) {
    const page = pages.get(id)
    if (!page) continue
    for (const { id, type, content, breadcrumbs, url, table } of [page, ...entries]) {
      results.push({ id, type, content, breadcrumbs, url, table } as SortedResult)
    }
  }
  return results
}

/** search the pages of a language */
export async function searchPages(
  event: HamurEvent,
  language: string,
  query: string,
  tag?: string[],
  limit?: number,
): Promise<SortedResult[]> {
  // a promise would belong to the request that made it, a Worker never settles it once that request is gone
  let index = indexes.get(language)
  if (!index) {
    index = await loadIndex(event, language)
    indexes.set(language, index)
  }
  return search(index, query, tag, limit)
}

export const searchDocs = defineHandler({
  route: "/api/search",
  method: "GET",
  raw: true,
  async handler(_, { event }) {
    const params = new URL(event.request.url).searchParams
    const query = params.get("query")
    const language = params.get("locale") ?? i18n.defaultLanguage
    if (!query || !i18n.languages.some((item) => item === language)) return Response.json([])

    const limit = Number(params.get("limit") ?? 60)
    return Response.json(
      await searchPages(
        event,
        language,
        query,
        params.get("tag")?.split(","),
        Number.isInteger(limit) ? limit : 60,
      ),
    )
  },
})
