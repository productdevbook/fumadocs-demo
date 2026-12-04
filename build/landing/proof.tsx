import { asMarkdown } from "fumadocs-core/server"
import { copy, quotes } from "#app/landing/content.ts"
import { Gallery, type Site } from "#app/landing/proof/gallery.tsx"
import { Stage } from "#app/landing/ui/stage.tsx"
import { fine, Go, heavy, type Metric, Section, text } from "#app/landing/ui/story.tsx"
import { cn } from "#app/lib/cn.ts"
import { owner, repo } from "#app/lib/github.ts"
import { arrange, showcases, vercel } from "#app/lib/showcases.ts"
import contributors from "../../content/contributors.json"
import { row, url } from "./markdown"

const { title, body } = copy.proof

export const emblem = (
  <>
    <circle cx={66} cy={36} r={28} {...fine} />
    <circle cx={52} cy={52} r={28} {...heavy} fill="var(--paper)" />
    <circle cx={38} cy={68} r={28} fill="currentColor" />
  </>
)

const sites: Site[] = arrange(showcases).featured

export async function Proof() {
  if (asMarkdown()) {
    const list: string[] = []
    for (const site of sites) list.push(`- [${site.name}](${site.url}): ${site.kind}`)
    const said: string[] = []
    for (const quote of quotes) said.push(`> ${quote.message}\n>\n> ${quote.name}, ${quote.role}`)
    return row(
      copy.proof,
      list.join("\n"),
      said.join("\n\n"),
      `[See every site in the showcase](${url("/showcase")}).`,
    )
  }

  const metrics: Metric[] = [
    { value: showcases.length + vercel.length, label: "showcased sites", href: "/showcase" },
    {
      value: contributors.length,
      label: "contributors",
      href: `https://github.com/${owner}/${repo}/graphs/contributors`,
    },
  ]
  return (
    <Section
      id="proof"
      layout="panorama"
      title={title}
      body={body}
      metrics={metrics}
      emblem={emblem}
      marks={{ under: "featured", sides: [sites[0].name, sites[sites.length - 1].name] }}
      closure={<Go href="/showcase">Showcase</Go>}
    >
      <Stage set="proof">
        <Gallery sites={sites} />
      </Stage>
      <div className="mt-12 grid gap-y-10 md:grid-cols-3 md:gap-x-(--col-gap) xl:mt-14">
        {quotes.map((quote) => (
          <figure
            key={quote.handle}
            className="grid grid-rows-[1fr_auto] gap-y-6 border-t-(length:--rule) border-ink pt-5"
          >
            <blockquote
              className={cn(text.prose, "max-w-[30em] [text-box:trim-start_cap_alphabetic]")}
            >
              {/* the opening mark hangs in the margin, so the words line up under the rule */}
              <p className="-indent-[0.37em]">&ldquo;{quote.message}&rdquo;</p>
            </blockquote>
            <figcaption className={cn(text.readout, "grid justify-items-start gap-y-1")}>
              <a
                href={`https://github.com/${quote.handle}`}
                target="_blank"
                rel="noreferrer noopener"
                className="hover:underline hover:underline-offset-4"
              >
                {quote.name}
              </a>
              <span className="text-ink-muted">{quote.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}
