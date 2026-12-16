import fonts from "@hamur/fonts"
import tailwind from "@hamur/tailwind"
import { defineConfig } from "hamur"
import { defaultFramework, frameworks } from "#app/lib/framework.ts"
import { siteUrl } from "#app/lib/site.ts"
import { frameworkPages } from "./build/remark-framework-links.ts"
import compat from "./modules/compat.ts"
import docs from "./modules/docs.ts"

const storyInstallation = {
  redirect: { to: `/docs/${defaultFramework}/integrations/story#installation`, status: 308 },
}

export default defineConfig(({ mode }) => ({
  framework: "react",
  site: { url: siteUrl, name: "Fumadocs on Hamur", env: "production" },
  use: [
    docs(),
    tailwind(),
    compat(),
    fonts({
      defaults: { subsets: ["latin"] },
      families: [
        { name: "Geist", provider: "google", weights: ["100 900"], preload: true },
        { name: "JetBrains Mono", provider: "google", weights: ["100 800"], preload: true },
        {
          name: "Noto Serif Display",
          provider: "google",
          weights: [600],
          styles: ["normal", "italic"],
        },
      ],
    }),
  ],
  build: {
    // fold small chunks into their importers, the landing page loaded over 200 of them
    minChunkSize: 16384,
    // the textures of the landing page are files, in its CSS they would hold back the first paint
    assetsInlineLimit: 0,
    // the smaller stylesheets come with the page, a request for each would hold back the first paint
    inlineStyles: 8192,
  },
  routeRules: {
    // the pages are those of https://www.fumadocs.dev, which search engines should list instead
    "/**": { noindex: true },
    "/en": { redirect: "/" },
    "/blog/rss.xml": { prerender: true },
    ...Object.fromEntries(
      ["docs", "blog", "showcase", "changelog"].flatMap((page) => [
        [`/en/${page}`, { redirect: `/${page}` }],
        [`/en/${page}/**`, { redirect: `/${page}/**` }],
      ]),
    ),
    // the pages of each framework became one page per framework
    ...Object.fromEntries(
      frameworks.flatMap(({ value }) =>
        ["manual-installation", "internationalization"].map((page) => [
          `/docs/${page}/${value}`,
          { redirect: { to: `/docs/${value}/${page}`, status: 308 } },
        ]),
      ),
    ),
    "/docs/integrations/story/next": storyInstallation,
    "/docs/integrations/story/vite": storyInstallation,
    ...Object.fromEntries(
      [...frameworkPages].flatMap((page) => [
        [`/docs/${page}`, { redirect: `/docs/${defaultFramework}/${page}` }],
        [`/docs/${page}/**`, { redirect: `/docs/${defaultFramework}/${page}/**` }],
        [`/docs/${page}.md`, { redirect: `/docs/${defaultFramework}/${page}.md` }],
      ]),
    ),
    "/export/epub": {
      headers: {
        "content-type": "application/epub+zip",
        "content-disposition": 'attachment; filename="fumadocs-docs.epub"',
      },
    },
    "/api/proxy": { rateLimit: { limit: 30, window: 60 } },
  },
  experimental: { mcp: true },
  cloudflare: {
    // a page has two representations, `server/markdown.ts` selects one by the `Accept` header
    runWorkerFirst: [
      "/",
      "/showcase",
      "/docs",
      "/docs/*",
      "/*/docs",
      "/*/docs/*",
      "!/*.md",
      "!/*.txt",
    ],
  },
  app: {
    head: {
      titleTemplate: "%s | Fumadocs",
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#0A0A0A", media: "(prefers-color-scheme: dark)" },
        { name: "theme-color", content: "#fff", media: "(prefers-color-scheme: light)" },
        { property: "og:site_name", content: "Fumadocs" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    },
  },
  ...(mode === "cloudflare" ? { preset: "cloudflare" } : {}),
}))
