import { redirect } from "hamur/app"
import { defineHandler, notFound } from "hamur/server"
import { z } from "zod"
import type { PageData, TreeData } from "#app/lib/content.ts"
import { frameworks, isFramework } from "#app/lib/framework.ts"
import { i18n } from "#app/lib/i18n.ts"
import { readDocsFile } from "./files.ts"

const language = z.enum(i18n.languages)

export const getPage = defineHandler({
  method: "GET",
  input: z.object({ language, slug: z.array(z.string()) }),
  async handler({ language, slug }, { event }): Promise<PageData> {
    const read = (slug: string[]) =>
      readDocsFile(event, `${language}/pages/${slug.join("/") || "index"}.json`)
    const page = await read(slug)
    if (page) return page.json()

    // a page that only some frameworks have, like `/docs/astro/integrations/og/next`
    const [first, ...rest] = slug
    if (isFramework(first)) {
      for (const { value } of frameworks) {
        const other = value !== first && (await read([value, ...rest]))
        if (other) throw redirect(((await other.json()) as PageData).url)
      }
    }
    notFound()
  },
})

export const getTree = defineHandler({
  method: "GET",
  input: z.object({ language }),
  async handler({ language }, { event }): Promise<TreeData> {
    const tree = await readDocsFile(event, `${language}/tree.json`)
    return tree ? tree.json() : notFound()
  },
})

/** the schema of API pages: JSON documents, or the SDL of GraphQL */
export const getSchema = defineHandler({
  method: "GET",
  input: z.object({ file: z.string() }),
  async handler({ file }, { event }): Promise<string> {
    const schema = await readDocsFile(event, `schemas/${file}`)
    return schema ? schema.text() : notFound()
  },
})
