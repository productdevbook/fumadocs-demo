import { createAsyncAPIPage } from "@fumadocs/asyncapi/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

export const AsyncAPIPage = createAsyncAPIPage({
  highlighter: apiHighlighter,
  loadDocument: async (id) => JSON.parse(await getSchema({ file: `asyncapi/${id}.json` })),
})
