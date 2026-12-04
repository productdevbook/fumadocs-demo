import type { Load } from "hamur/app"
import { languageOf } from "#app/lib/params.ts"
import { getTree } from "#server"

export const load = (({ params }) => getTree({ language: languageOf(params) })) satisfies Load
