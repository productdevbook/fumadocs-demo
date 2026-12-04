import { createOpenAPIPage } from "fumadocs-openapi/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

export const OpenAPIPage = createOpenAPIPage({
  highlighter: apiHighlighter,
  loadDocument: async (id) => JSON.parse(await getSchema({ file: `openapi/${id}.json` })),
})
