import { notFound } from "hamur/app"
import * as stories from "../../../../content/docs/ui/layouts/layouts.story"
import type { Route } from "./+types/[[...path]]"

export const load = (({ params }) => {
  if (!(params.name in stories)) notFound()
}) satisfies Route.Load
