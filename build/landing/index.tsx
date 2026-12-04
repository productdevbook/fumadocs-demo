import path from "node:path"
import { renderRoute } from "fumadocs-core/server"
import { components } from "#app/landing/components.ts"
import { name, serialize } from "../serialize"
import { Landing } from "./page"
import { Showcase } from "./showcase"

for (const [value, component] of Object.entries(components)) name(component, value)

/** the landing page and the showcase as data in `out`, and as Markdown next to the pages */
export async function writeLanding(out: string) {
  for (const [file, page] of [
    ["index", <Landing key="index" />],
    ["showcase", <Showcase key="showcase" />],
  ] as const) {
    const markdown = await renderRoute(page)
    if (!markdown) throw new Error(`no Markdown of ${file}`)
    await Bun.write(`.data/landing/${file}.md`, markdown)
    await Bun.write(
      path.join(out, `landing/${file}.json`),
      JSON.stringify(await serialize(page, file)),
    )
  }
}
