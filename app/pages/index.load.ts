import { summary } from "#app/landing/content.ts"
import { landingHead } from "#app/lib/landing.ts"
import { getLanding } from "#server"

export const load = () => getLanding({ page: "index" })

export const head = () => {
  const { link = [], ...page } = landingHead({
    title: "Fumadocs",
    description: summary,
    path: "/",
    markdown: "/index.md",
  })
  return {
    title: "Fumadocs",
    titleTemplate: "%s",
    ...page,
    // the machine is first in the hero's markup and last on a phone, painted before the rest it would jump
    link: [...link, { rel: "expect", href: "#hero", blocking: "render" }],
  }
}
