import { asMarkdown } from "fumadocs-core/server"
import { copy } from "#app/landing/content.ts"
import { SearchDevice, SearchKey } from "#app/landing/details/search.tsx"
import { Stage } from "#app/landing/ui/stage.tsx"
import { fine, heavy, Section } from "#app/landing/ui/story.tsx"
import { i18n } from "#app/lib/i18n.ts"
import { source } from "../source"
import { row } from "./markdown"

const { title, body } = copy.details

export function Details() {
  if (asMarkdown()) return row(copy.details)

  // the pages under `headless/search`, besides its index
  let engines = 0
  for (const page of source.getPages(i18n.defaultLanguage))
    if (page.slugs[0] === "headless" && page.slugs[1] === "search" && page.slugs.length === 3)
      engines++

  return (
    <Section
      id="details"
      title={title}
      body={body}
      metrics={[{ value: engines, label: "search engines", href: "/docs/headless/search" }]}
      emblem={
        <>
          <defs>
            <mask id="emblem-details-bite">
              <rect width={104} height={104} fill="white" />
              <rect x={60} y={62} width={44} height={42} fill="black" />
            </mask>
            <clipPath id="emblem-details-piece">
              <circle cx={58} cy={58} r={34} />
            </clipPath>
          </defs>
          <circle cx={36} cy={36} r={30} {...fine} />
          <circle cx={58} cy={58} r={34} fill="currentColor" mask="url(#emblem-details-bite)" />
          <g transform="translate(8 8)">
            <rect
              x={60}
              y={62}
              width={44}
              height={42}
              fill="currentColor"
              clipPath="url(#emblem-details-piece)"
            />
            <path d="M66 72H82" {...heavy} stroke="var(--paper)" />
          </g>
        </>
      }
      marks={{ under: "hide prefix", sides: ["always", "never"] }}
      closure={<SearchKey />}
    >
      <Stage set="details">
        <SearchDevice />
      </Stage>
    </Section>
  )
}
