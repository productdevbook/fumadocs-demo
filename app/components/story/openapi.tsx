import { createOpenAPIPage } from "fumadocs-openapi/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

/** the docs' API page, laid out to fit one screen: the response lives in the playground */
export const OpenAPIPage = createOpenAPIPage({
  highlighter: apiHighlighter,
  loadDocument: async (id) => JSON.parse(await getSchema({ file: `openapi/${id}.json` })),
  content: {
    renderOperationLayout: (slots) => (
      <div className="grid gap-x-6 gap-y-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0">
          {slots.apiPlayground}
          {slots.description}
          {slots.parameters}
        </div>
        <div className="min-w-0">{slots.apiExample}</div>
      </div>
    ),
    renderAPIExampleLayout: (slots) => slots.usageTabs,
  },
})
