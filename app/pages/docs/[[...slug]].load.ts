import type { LoadHead } from "hamur/app"
import { loadPage, pageHead } from "#app/lib/docs.ts"
import type { Route } from "./+types/[[...slug]]"

export const load = (({ params }) => loadPage(params)) satisfies Route.Load

export const head = (({ data }) => pageHead(data)) satisfies LoadHead<typeof load>
