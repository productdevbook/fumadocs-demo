<h1 align="center">Fumadocs on Hamur</h1>

<p align="center">
  The documentation site of <a href="https://www.fumadocs.dev">Fumadocs</a>, rebuilt on <a href="https://hamur.dev">Hamur</a> with React.
</p>

<p align="center">
  <a href="https://fumadocs.hamur.dev"><b>Live demo</b></a> &nbsp;·&nbsp;
  <a href="https://hamur.dev"><b>Hamur docs</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/fuma-nama/fumadocs/tree/dev/apps/docs"><b>Original</b></a>
</p>

This is not the official site: read the docs at [fumadocs.dev](https://www.fumadocs.dev). The demo has the landing page, the showcase, the blog, the changelog and the same docs pages in English, Japanese and Traditional Chinese, with Twoslash, type tables, live previews, the OpenAPI, AsyncAPI and GraphQL pages and the search of the original. It runs on a Cloudflare Worker. Canonical URLs point to the original, and search engines are asked not to index the demo.

## How it works

Hamur has no React Server Components, and a Worker has no file system. So `build/` renders every docs page once, server components included, and writes the result as data to `.data/docs`: 1359 pages in about 11 seconds. What only runs in the browser stays a reference to a component of `app/components/registry.ts`, and `app/components/content.tsx` turns the data back into React elements. The build then prerenders the pages from that data. The search index is written the same way and loaded by `/api/search`. The landing page, the blog and the changelog are rendered the same way. The Markdown versions, the `llms.txt` files, the Open Graph images, the EPUB and the sitemap are files that `build/public.ts` writes.

## Run

```sh
bun install
bun run dev          # http://localhost:3000, compiles the docs the first time
bun run content      # compile the docs again after a change in content/
bun run changelog    # fetch the releases for the changelog from GitHub
bun run build && bun run start
```

## Deploy

```sh
bunx hamur build --mode cloudflare
bunx wrangler deploy --config .output/wrangler.json
```

## From Next to Hamur

| Fumadocs docs | This demo |
|---|---|
| `next.config.ts`, its redirects | `hamur.config.ts`, `routeRules` |
| `app/[lang]/layout.tsx`, `app/provider.tsx` | `app/app.tsx`, `app/components/provider.tsx` |
| `proxy.ts`, which hides the default language | two routes of one page: `pages/docs` and `pages/[lang=locale]/docs` |
| `(landing)/page.tsx`, a tree of server components | `build/landing`, drawn by `pages/index.tsx` with the components of `app/landing` |
| `index.md/route.tsx`, `renderRoute()` | `.data/public/index.md`, a public file that the build writes |
| `(home)/blog`, `(home)/changelog` | `pages/blog`, `pages/changelog`, their data from `build/blog-pages.tsx` and `build/changelog-pages.tsx` |
| `blog/rss.xml/route.ts` | `blogFeed` in `server/blog.ts`, prerendered |
| CSS modules | plain CSS with prefixed names and a map of them, `app/landing/ui/stage.classes.ts` |
| `docs/layout.tsx`, which reads the page tree | `app/layouts/docs.tsx`, with the tree in its `reads` |
| `docs/[[...slug]]/page.tsx`, `generateMetadata` | `[[...slug]].tsx`, with `reads`, and `useHead` in `app/components/docs-page.tsx` |
| `generateStaticParams` | the `prerender:routes` hook in `modules/docs.ts` |
| server components in MDX | rendered by `build/` |
| `'use client'` components in MDX | `app/components/registry.ts` |
| `fumadocs-mdx/next` | `fumadocs-mdx/bun`, in `build/preload.ts` |
| `app/api/search/route.ts` | `server/search.ts` |
| `proxy.ts`, which answers with Markdown | `server/markdown.ts`, a stage of the server's `pipeline()` |
| `llms.txt`, `llms.mdx`, `og`, `export/epub`, `sitemap.ts` | `build/public.ts`, written at build time |
| `app/api/mcp/route.ts` | `server/mcp.ts`, the `mcp` key of a handler |
| `app/[lang]/story` | `app/pages/story` |
| `next/font/google` | `@hamur/fonts` |
| `next/image`, image imports | `app/components/image.tsx`, `import image from "./image.png?meta"` |
| `next/dynamic` | `app/lib/dynamic.tsx` |
| `@tailwindcss/postcss` | `@hamur/tailwind` |

`modules/compat.ts` holds two workarounds for Bun's CSS output.

## Differences

- A banner says that this is a demo.
- Page feedback is not sent anywhere, and the form says so.
- The AI chat calls no model and answers that it is off. The MCP server has the tools to list, read and search pages.
- `/api/proxy` of the OpenAPI playground only sends requests over https to the two servers in `scalar.yaml`, without cookies and redirects.
- Images are served as they are, without resizing. The screenshots of the showcase, at most 960 px wide, and two large images of the blog are stored as WebP.
- The changelog is a snapshot of the newest 1000 releases, `content/changelog.json`, not a call to GitHub.
- The contributors on the landing page are a list in `content/contributors.json`, not a call to GitHub.

## Where the files come from

Content, components and styles come from `apps/docs` of [fuma-nama/fumadocs](https://github.com/fuma-nama/fumadocs) at commit `bb44e15`. Some pages include files from elsewhere in that repository, and only those files are copied:

| Here | There |
|---|---|
| `examples/docs` | `apps/docs` |
| `app/landing`, `build/landing`, `content/landing` | `apps/docs/app/[lang]/(landing)` |
| `examples/*`, the others | `examples/*` |
| `content/last-modified.json` | the dates of the Git history |

## License

[MIT](LICENSE), copyright of the original authors.
