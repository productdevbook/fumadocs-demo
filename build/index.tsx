import { mkdir, rm } from "node:fs/promises"
import path from "node:path"
import storyPlugin from "@fumadocs/story/vite"
import type { ExportedData } from "fumadocs-core/search/flexsearch"
import { getLayoutTabs } from "fumadocs-ui/layouts/shared"
import type { stories } from "#app/components/stories.ts"
import type { PageData, TreeData } from "#app/lib/content.ts"
import { i18n } from "#app/lib/i18n.ts"
import { getSection } from "#app/lib/navigation.ts"
import { story } from "../content/docs/(framework)/[framework]/integrations/story/client.story"
import * as layouts from "../content/docs/ui/layouts/layouts.story"
import dates from "../content/last-modified.json"
import { asyncapi } from "./asyncapi"
import { writeBlog } from "./blog-pages"
import { writeChangelog } from "./changelog-pages"
import { getPageComponents } from "./components"
import { graphql } from "./graphql"
import { writeLanding } from "./landing"
import { docsLlms } from "./llms"
import { openapi } from "./openapi"
import * as previews from "./previews"
import { writePublicFiles } from "./public"
import { search } from "./search"
import { name, serialize } from "./serialize"
import { type Page, source } from "./source"
import { storyDemo } from "./story-demo"

/** the dates of the original repository, its history is not part of this one */
const lastModified: Record<string, string> = dates

const out = path.resolve(".data/docs")
const started = performance.now()

for (const { WithControl, title } of [
  { WithControl: layouts.docs.WithControl, title: "Docs Layout" },
  { WithControl: layouts.notebook.WithControl, title: "Notebook Layout" },
  { WithControl: layouts.spacious.WithControl, title: "Spacious Layout" },
  { WithControl: layouts.flux.WithControl, title: "Flux Layout" },
  { WithControl: layouts.glass.WithControl, title: "Glass Layout" },
  { WithControl: layouts.home.WithControl, title: "Home Layout" },
  { WithControl: story.WithControl, title: "Callout" },
] satisfies { WithControl: unknown; title: keyof typeof stories }[]) {
  name(WithControl, title)
}

/** the Vite plugin of stories, it adds the controls that it reads from the types of a component */
function createStoryTransformer() {
  const plugin = storyPlugin() as unknown as {
    configResolved(config: { root: string }): void
    transform: { handler(code: string, id: string): Promise<string> }
  }
  plugin.configResolved({ root: process.cwd() })
  return plugin.transform.handler
}

async function write(file: string, data: unknown) {
  await Bun.write(path.join(out, file), typeof data === "string" ? data : JSON.stringify(data))
}

async function compile(page: Page): Promise<PageData> {
  const base = {
    url: page.url,
    title: page.data.title ?? "",
    description: page.data.description,
    languages: Object.fromEntries(
      i18n.languages.flatMap((language) => {
        const url = source.getPage(page.slugs, language)?.url
        return url ? [[language, url]] : []
      }),
    ),
  }

  if (page.type === "openapi") return api("openapi", page.data.getOpenAPIPageProps())
  if (page.type === "asyncapi") return api("asyncapi", page.data.getAsyncAPIPageProps())
  if (page.type === "graphql") return api("graphql", page.data.getGraphQLPageProps())

  function api(type: "openapi" | "asyncapi" | "graphql", props: object): PageData {
    return { ...base, type, props: props as Record<string, unknown> }
  }

  const { body: Body, toc } = await page.data.load()
  const { preview } = page.data
  const Preview = preview ? previews[preview as keyof typeof previews] : undefined

  return {
    ...base,
    type: "docs",
    toc: (await serialize(toc, `${page.url} toc`)) as never,
    preview: Preview && (await serialize(<Preview />, `${page.url} preview`)),
    body: await serialize(<Body components={getPageComponents(page)} />, page.url),
    lastModified: lastModified[`content/docs/${page.path}`],
    githubPath: (source.getPage(page.slugs) ?? page).path,
  }
}

await rm(out, { recursive: true, force: true })
await rm(".data/public", { recursive: true, force: true })
await mkdir(out, { recursive: true })

for (const language of i18n.languages) {
  const tree = source.getPageTree(language)
  const sections: TreeData["sections"] = {}
  getLayoutTabs(tree, {
    transform(option, node) {
      const meta = node.root !== "framework" && node.icon && source.getNodeMeta(node)
      if (meta && node.$id) sections[node.$id] = getSection(meta.path)
      return option
    },
  })
  await write(`${language}/tree.json`, {
    tree: await serialize(tree, `${language} tree`),
    sections,
  } satisfies TreeData)
}

const pages = source.getPages()
const queue = pages.values()
await Promise.all(
  Array.from({ length: 16 }, async () => {
    for (const page of queue) {
      await write(
        `${page.locale}/pages/${page.slugs.join("/") || "index"}.json`,
        await compile(page),
      )
    }
  }),
)

const indexes = (await search.export()) as ExportedData
if (indexes.type === "i18n")
  for (const language in indexes.raw) await write(`${language}/search.json`, indexes.raw[language])

await writeLanding(out)

const storyFiles = [
  "content/landing/planet/planet.story.tsx",
  "content/docs/ui/layouts/layouts.story.tsx",
  "content/docs/(framework)/[framework]/integrations/story/client.story.tsx",
]
const transform = createStoryTransformer()
for (const file of storyFiles) {
  await Bun.write(
    `.data/stories/${path.basename(file)}`,
    await transform(await Bun.file(file).text(), path.resolve(file)),
  )
}

await write(
  "routes.json",
  Object.fromEntries(
    i18n.languages.map((language) => [language, source.getPages(language).map((page) => page.url)]),
  ),
)
for (const id of Object.keys(await openapi.getSchemas()))
  await write(`schemas/openapi/${id}.json`, (await openapi.getSchema(id)).bundled)
for (const id of Object.keys(await asyncapi.getSchemas()))
  await write(`schemas/asyncapi/${id}.json`, (await asyncapi.getSchema(id)).bundled)
for (const id of Object.keys(await graphql.getSchemas()))
  await write(`schemas/graphql/${id}.graphql`, (await graphql.getSchema(id)).sdl)

await write("story-demo.json", await serialize(storyDemo, "story demo"))
await write("pages.txt", await docsLlms.index(i18n.defaultLanguage))
await write("home-routes.json", [
  ...(await writeBlog(out)),
  "/blog/test",
  ...(await writeChangelog(out)),
])

console.log(`${pages.length} docs pages in ${((performance.now() - started) / 1000).toFixed(1)} s`)

await writePublicFiles(lastModified)
process.exit(0)
