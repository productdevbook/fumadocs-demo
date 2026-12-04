import { defineHandler, notFound } from "hamur/server"
import { readDocsFile } from "./files.ts"

export const openapiSchema = defineHandler({
  route: "/api/openapi/:id",
  method: "GET",
  raw: true,
  handler: async ({ id }, { event }) =>
    (await readDocsFile(event, `schemas/openapi/${id}.json`)) ?? notFound(),
})

export const asyncapiSchema = defineHandler({
  route: "/api/asyncapi/:id",
  method: "GET",
  raw: true,
  handler: async ({ id }, { event }) =>
    (await readDocsFile(event, `schemas/asyncapi/${id}.json`)) ?? notFound(),
})

export const graphqlSchema = defineHandler({
  route: "/api/graphql-schema/:id",
  method: "GET",
  raw: true,
  async handler({ id }, { event }) {
    const file = await readDocsFile(event, `schemas/graphql/${id}.graphql`)
    return file ? new Response(await file.text()) : notFound()
  },
})
