import { defineHandler, notFound } from "hamur/server"
import type { SerializedNode } from "#app/lib/content.ts"
import { readDocsFile } from "./files.ts"

/** the screen of `build/story-demo.tsx` */
export const getStoryDemo = defineHandler({
  method: "GET",
  async handler(_: undefined, { event }): Promise<SerializedNode> {
    const file = await readDocsFile(event, "story-demo.json")
    return file ? file.json() : notFound()
  },
})
