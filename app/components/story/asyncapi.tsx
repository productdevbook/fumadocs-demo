import { createAsyncAPIPage } from "@fumadocs/asyncapi/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

/** the docs' AsyncAPI page, laid out to fit one screen */
export const AsyncAPIPage = createAsyncAPIPage({
  highlighter: apiHighlighter,
  loadDocument: async (id) => JSON.parse(await getSchema({ file: `asyncapi/${id}.json` })),
  content: {
    // the channel and its parameters, a code sample beside them once there is room
    renderOperationLayout: (slots) => (
      <div className="grid gap-x-6 gap-y-4 @xl:grid-cols-2">
        <div className="min-w-0">
          {slots.connection}
          {slots.parameters}
        </div>
        <div className="min-w-0 @max-xl:hidden">{slots.usage}</div>
      </div>
    ),
  },
})
