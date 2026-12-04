import { defineHandler, notFound } from "hamur/server"
import { z } from "zod"
import type { SerializedNode } from "#app/lib/content.ts"
import { readDocsFile } from "./files.ts"

export const getLanding = defineHandler({
  method: "GET",
  input: z.object({ page: z.enum(["index", "showcase"]) }),
  async handler({ page }, { event }): Promise<{ body: SerializedNode }> {
    const body = await readDocsFile(event, `landing/${page}.json`)
    return body ? { body: await body.json() } : notFound()
  },
})
