import { useHead } from "@hamur/adapter-react"
import type { Document } from "fumadocs-openapi"
import type { PageMeta } from "hamur/app"
import { field, path } from "#app/landing/generate/demo.ts"
import { Frame } from "#app/landing/generate/frame.tsx"
import spec from "#app/landing/generate/openapi.json"

export const meta = { layout: false, rules: { prerender: true } } satisfies PageMeta

const before = structuredClone(spec)
const { get } = before.paths[path]
Reflect.deleteProperty(
  before.components.schemas.Planet.properties.physicalProperties.properties,
  field,
)
Reflect.deleteProperty(
  get.responses["200"].content["application/json"].example.physicalProperties,
  field,
)

/** Generate's screen on the landing */
export default function Page() {
  useHead({ title: "Fumadocs", titleTemplate: "%s" })
  return <Frame before={before as Document} after={spec as Document} />
}
