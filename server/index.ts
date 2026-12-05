import {
  middleware,
  notFound,
  pages,
  pipeline,
  routeRules,
  serverRoutes,
  staticFiles,
} from "hamur/pipeline"
import { defineServer } from "hamur/server"
import { markdown } from "./markdown.ts"
import { scriptPriority } from "./priority.ts"

export { blogFeed, getBlog, getBlogPost, getBlogTag, getBlogTest, getChangelog } from "./blog.ts"
export { chat } from "./chat.ts"
export { getPage, getSchema, getTree } from "./docs.ts"
export { graphql } from "./graphql.ts"
export { getLanding } from "./landing.ts"
export { mcp } from "./mcp.ts"
export { proxy } from "./proxy.ts"
export { asyncapiSchema, graphqlSchema, openapiSchema } from "./schemas.ts"
export { searchDocs } from "./search.ts"
export { getStoryDemo } from "./story.ts"

export default defineServer({
  plugins: [scriptPriority],
  fetch: pipeline(
    markdown,
    staticFiles(),
    routeRules(),
    middleware(),
    serverRoutes(),
    pages(),
    notFound(),
  ),
})
