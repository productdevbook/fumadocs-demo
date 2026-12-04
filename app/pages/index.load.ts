import { summary } from "#app/landing/content.ts"
import { landingHead } from "#app/lib/landing.ts"
import { getLanding } from "#server"

export const load = () => getLanding({ page: "index" })

export const head = () => ({
  title: "Fumadocs",
  titleTemplate: "%s",
  ...landingHead({
    title: "Fumadocs",
    description: summary,
    path: "/",
    markdown: "/index.md",
  }),
})
