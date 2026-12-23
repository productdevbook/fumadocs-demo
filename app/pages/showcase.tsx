import { read, useData, useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { toNode } from "#app/components/content.tsx"
import { components } from "#app/landing/components.ts"
import { getLanding } from "#server"
import { landingHead } from "#app/lib/landing.ts"

export const meta = { layout: "landing", rules: { prerender: true } } satisfies PageMeta

export const reads = { landing: read(getLanding, { page: "showcase" }) }

export default function Page() {
  const { body } = useData(reads).landing
  useHead({
    title: "Showcase",
    ...landingHead({
      title: "Showcase | Fumadocs",
      description: "Docs sites and blogs built with Fumadocs.",
      path: "/showcase",
      markdown: "/showcase.md",
    }),
  })
  return toNode(body, components)
}
