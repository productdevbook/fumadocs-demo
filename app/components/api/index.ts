import { dynamic } from "#app/lib/dynamic.tsx"

export const OpenAPIPage = dynamic(() =>
  import("./openapi-page.tsx").then((mod) => mod.OpenAPIPage),
)
export const AsyncAPIPage = dynamic(() =>
  import("./asyncapi-page.tsx").then((mod) => mod.AsyncAPIPage),
)
export const GraphQLPage = dynamic(() =>
  import("./graphql-page.tsx").then((mod) => mod.GraphQLPage),
)
