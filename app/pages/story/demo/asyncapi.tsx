import { read, useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { AsyncAPIPage } from "#app/components/story/asyncapi.tsx"
import { DemoPage } from "#app/components/story/screen.tsx"
import { getPage } from "#server"

export const meta = { rules: { prerender: true } } satisfies PageMeta

export const reads = {
  page: read(getPage, { language: "en", slug: ["asyncapi", "planets", "subscribeToPlanetEvents"] }),
}

export default function Page() {
  return <DemoPage page={useData(reads).page} Component={AsyncAPIPage} />
}
