import { useRoute } from "@hamur/adapter-react"
import { StoryNavigation } from "#app/components/story/navigation.tsx"
import * as stories from "../../../../content/docs/ui/layouts/layouts.story"

export default function Page() {
  const { name } = useRoute().params
  // the story's own component: `<Frame />` can't tell the page framing it once it has rendered
  return <StoryNavigation Component={stories[name as keyof typeof stories]._private_.component!} />
}
