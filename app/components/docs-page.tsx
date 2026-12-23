import { SponsorsMarquee } from "@fumari/sponsors/client"
import { useHead } from "@hamur/adapter-react"
import Link from "fumadocs-core/link"
import type { TOCItemType } from "fumadocs-core/toc"
import { buttonVariants } from "fumadocs-ui/components/ui/button"
import {
  DocsBody,
  MarkdownCopyButton,
  DocsPage as Page,
  PageLastUpdate,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page"
import { type ComponentType, useMemo } from "react"
import type { DocsPageData, PageData } from "#app/lib/content.ts"
import { pageHead } from "#app/lib/docs.ts"
import { owner, repo } from "#app/lib/github.ts"
import { AsyncAPIPage, GraphQLPage, OpenAPIPage } from "./api/index.ts"
import { toNode } from "./content.tsx"
import { Feedback, FeedbackText } from "./feedback/client.tsx"

const apiPages = { openapi: OpenAPIPage, asyncapi: AsyncAPIPage, graphql: GraphQLPage }
const tableOfContent = { footer: <SponsorsMarquee /> }

export function DocsPage({ page }: { page: PageData }) {
  useHead(pageHead(page))
  if (page.type === "docs") return <ContentPage key={page.url} page={page} />

  const ApiPage = apiPages[page.type] as ComponentType<Record<string, unknown>>
  return (
    <Page full tableOfContent={tableOfContent}>
      <h1 className="text-[1.75em] font-semibold">{page.title}</h1>

      <DocsBody>
        <ApiPage key={page.url} {...page.props} />
      </DocsBody>
    </Page>
  )
}

function ContentPage({ page }: { page: DocsPageData }) {
  const { toc, preview, body } = useMemo(
    () => ({
      toc: toNode(page.toc) as unknown as TOCItemType[],
      preview: toNode(page.preview),
      body: toNode(page.body),
    }),
    [page],
  )

  return (
    <Page toc={toc} tableOfContent={tableOfContent}>
      <h1 className="text-[1.75em] font-semibold">{page.title}</h1>
      <p className="text-lg text-fd-muted-foreground mb-2">{page.description}</p>
      <div className="flex flex-row flex-wrap gap-2 items-center border-b pb-6 mb-4">
        <MarkdownCopyButton markdownUrl={`${page.url}.md`} />
        <ViewOptionsPopover
          markdownUrl={`${page.url}.md`}
          githubUrl={`https://github.com/${owner}/${repo}/blob/dev/apps/docs/content/docs/${encodeURI(page.githubPath)}`}
        />
      </div>
      <div className="prose flex-1 text-fd-foreground/90">
        {preview}
        <FeedbackText>{body}</FeedbackText>
      </div>
      <Feedback />
      {page.lastModified && <PageLastUpdate date={new Date(page.lastModified)} />}
    </Page>
  )
}

export function DocsNotFound() {
  useHead({ title: "Not Found" })
  return (
    <div className="flex flex-col items-center justify-center text-center gap-4 p-8 [grid-area:main]">
      <h1 className="text-4xl font-bold font-mono">Not Found</h1>
      <Link href="/" className={buttonVariants({ variant: "secondary" })}>
        Return to Home
      </Link>
    </div>
  )
}
