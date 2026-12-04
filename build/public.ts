import { mkdir, rm } from "node:fs/promises"
import path from "node:path"
import { exportEpub } from "fumadocs-epub"
import { getImageUrl, siteUrl } from "#app/lib/site.ts"
import { getTextFiles } from "./llms"
import { renderImage } from "./og"
import { source } from "./source"

const out = path.resolve(".data/public")

const write = (file: string, data: string | Uint8Array) => Bun.write(path.join(out, file), data)

function sitemap(lastModified: Record<string, string>) {
  const urls = [
    { path: "/", changeFrequency: "monthly", priority: 1 },
    { path: "/showcase", changeFrequency: "monthly", priority: 0.8 },
    ...source.getPages().flatMap((page) =>
      page.type === "docs"
        ? {
            path: page.url,
            lastModified: lastModified[`content/docs/${page.path}`],
            changeFrequency: "weekly",
            priority: 0.5,
          }
        : [],
    ),
  ].map(({ path, changeFrequency, priority, ...page }) => {
    const modified =
      "lastModified" in page && page.lastModified
        ? `<lastmod>${new Date(page.lastModified).toISOString()}</lastmod>\n`
        : ""
    return `<url>
<loc>${Bun.escapeHTML(new URL(path, siteUrl).href)}</loc>
${modified}<changefreq>${changeFrequency}</changefreq>
<priority>${priority}</priority>
</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`
}

/** the route handlers of the original with one answer, as files */
export async function writePublicFiles(lastModified: Record<string, string>) {
  await rm(out, { recursive: true, force: true })
  await mkdir(out, { recursive: true })

  let started = performance.now()
  const done = (name: string) => {
    console.log(`${name} in ${((performance.now() - started) / 1000).toFixed(1)} s`)
    started = performance.now()
  }

  for await (const [file, text] of getTextFiles()) await write(file, text)
  done("Markdown files")

  await write("/sitemap.xml", sitemap(lastModified))
  await write(
    "/export/epub",
    await exportEpub({
      source,
      async getMarkdown(page) {
        if (page.type === "docs") return page.data.getText("raw")
      },
      title: "Fumadocs Documentation",
      author: "Fuma Nama",
      description: "Documentation for Fumadocs - the React.js documentation framework",
      cover: "/banner.png",
    }),
  )
  done("EPUB")

  const queue = source.getPages().values()
  await Promise.all(
    Array.from({ length: 16 }, async () => {
      for (const page of queue) await write(getImageUrl(page.url), await renderImage(page))
    }),
  )
  done("Open Graph images")
}
