import { landingHead } from "#app/lib/landing.ts"
import { getLanding } from "#server"

export const load = () => getLanding({ page: "showcase" })

export const head = () => ({
  title: "Showcase",
  ...landingHead({
    title: "Showcase | Fumadocs",
    description: "Docs sites and blogs built with Fumadocs.",
    path: "/showcase",
    markdown: "/showcase.md",
  }),
})
