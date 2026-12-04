import path from "node:path"
import { createAsyncAPI } from "@fumadocs/asyncapi/server"

export const asyncapi = createAsyncAPI({
  input: { scalar: path.resolve("./scalar-asyncapi.yaml") },
  includeDocument: false,
})
