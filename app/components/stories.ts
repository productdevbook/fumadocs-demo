import { dynamic } from "#app/lib/dynamic.tsx"

const layouts = () => import("../../content/docs/ui/layouts/layouts.story")

/** the stories of the docs by their display name */
export const stories = {
  "Docs Layout": dynamic(() => layouts().then((mod) => mod.docs.WithControl)),
  "Notebook Layout": dynamic(() => layouts().then((mod) => mod.notebook.WithControl)),
  "Spacious Layout": dynamic(() => layouts().then((mod) => mod.spacious.WithControl)),
  "Flux Layout": dynamic(() => layouts().then((mod) => mod.flux.WithControl)),
  "Glass Layout": dynamic(() => layouts().then((mod) => mod.glass.WithControl)),
  "Home Layout": dynamic(() => layouts().then((mod) => mod.home.WithControl)),
  Callout: dynamic(() =>
    import("../../content/docs/(framework)/[framework]/integrations/story/client.story").then(
      (mod) => mod.story.WithControl,
    ),
  ),
}
