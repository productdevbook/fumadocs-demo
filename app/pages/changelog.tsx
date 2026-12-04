import { useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { Placeholder } from "#app/components/placeholder.tsx"

export const meta = { layout: "home", rules: { prerender: true } } satisfies PageMeta

export default function Page() {
  useHead({ title: "Changelog" })
  return <Placeholder title="Changelog" href="/changelog" />
}
