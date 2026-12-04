import type { PageMeta } from "hamur/app"
import { OpenAPIPage } from "#app/components/story/openapi.tsx"
import { DemoPage } from "#app/components/story/screen.tsx"

export const meta = { rules: { prerender: true } } satisfies PageMeta

export default function Page() {
  return <DemoPage Component={OpenAPIPage} />
}
