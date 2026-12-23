import { read, useData, useHead } from "@hamur/adapter-react"
import type { HeadInput, PageMeta } from "hamur/app"
import { toNode } from "#app/components/content.tsx"
import { components } from "#app/landing/components.ts"
import "katex/dist/katex.min.css"
import { getLanding } from "#server"
import { landingHead } from "#app/lib/landing.ts"
import { summary } from "#app/landing/content.ts"

export const meta = { layout: "landing", rules: { prerender: true } } satisfies PageMeta

export const reads = { landing: read(getLanding, { page: "index" }) }

const { link = [], ...page } = landingHead({
  title: "Fumadocs",
  description: summary,
  path: "/",
  markdown: "/index.md",
})
const head = {
  title: "Fumadocs",
  titleTemplate: "%s",
  ...page,
  // the machine is first in the hero's markup and last on a phone, painted before the rest it would jump
  link: [...link, { rel: "expect", href: "#hero", blocking: "render" }],
} satisfies HeadInput

export default function Page() {
  const { body } = useData(reads).landing
  useHead(head)
  return toNode(body, components)
}
