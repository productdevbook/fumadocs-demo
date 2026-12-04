import { createGraphQLPage } from "@fumadocs/graphql/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

/** the docs' GraphQL page, laid out to fit one screen */
export const GraphQLPage = createGraphQLPage({
  highlighter: apiHighlighter,
  playground: {
    url: "/api/graphql",
    subscriptionUrl: "/api/graphql",
  },
  loadSchema: (id) => getSchema({ file: `graphql/${id}.graphql` }),
  content: {
    // the example query beside the operation once there is room, the long list it returns left out
    renderOperationLayout: (slots) => (
      <div className="grid gap-x-6 gap-y-4 @xl:grid-cols-2">
        <div className="min-w-0">
          {slots.playground}
          <div className="my-4 empty:hidden">{slots.description}</div>
          {slots.arguments}
        </div>
        <div className="min-w-0 @max-xl:hidden">{slots.example}</div>
      </div>
    ),
  },
})
