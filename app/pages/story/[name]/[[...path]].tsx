import { useRoute } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { StoryNavigation } from "#app/components/story/navigation.tsx"
import * as stories from "../../../../content/docs/ui/layouts/layouts.story"

export const meta = {
  validate: (route) =>
    ["docs", "notebook", "spacious", "flux", "glass", "home"].includes(String(route.params.name)),
} satisfies PageMeta

export default function Page() {
  const { name } = useRoute().params
  // the story's own component: `<Frame />` can't tell the page framing it once it has rendered
  return <StoryNavigation Component={stories[name as keyof typeof stories]._private_.component!} />
}
