import type { Graph } from "#app/components/graph-view.tsx"
import { i18n } from "#app/lib/i18n.ts"
import { source } from "./source"

export async function buildGraph(): Promise<Graph> {
  const graph: Graph = { links: [], nodes: [] }

  await Promise.all(
    source.getPages(i18n.defaultLanguage).map(async (page) => {
      if (page.type !== "docs") return

      graph.nodes.push({
        id: page.url,
        url: page.url,
        text: page.data.title,
        description: page.data.description,
      })

      const { extractedReferences = [] } = await page.data.load()
      for (const ref of extractedReferences) {
        const refPage = source.getPageByHref(ref.href)
        if (refPage?.page.type !== "docs") continue

        graph.links.push({
          source: page.url,
          target: refPage.page.url,
        })
      }
    }),
  )

  return graph
}
