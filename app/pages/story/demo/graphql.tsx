import type { PageMeta } from "hamur/app"
import { GraphQLPage } from "#app/components/story/graphql.tsx"
import { DemoPage } from "#app/components/story/screen.tsx"

export const meta = { rules: { prerender: true } } satisfies PageMeta

export default function Page() {
  return <DemoPage Component={GraphQLPage} />
}
