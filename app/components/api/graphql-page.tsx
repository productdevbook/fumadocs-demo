import { createGraphQLPage } from "@fumadocs/graphql/ui"
import { apiHighlighter } from "#app/lib/highlighter.ts"
import { getSchema } from "#server"

export const GraphQLPage = createGraphQLPage({
  highlighter: apiHighlighter,
  playground: {
    url: "/api/graphql",
    // subscriptions use GraphQL over SSE
    subscriptionUrl: "/api/graphql",
  },
  loadSchema: (id) => getSchema({ file: `graphql/${id}.graphql` }),
})
