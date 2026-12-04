import { registerSearchTool, registerSourceTools } from "fumadocs-core/mcp"
import { asMarkdown } from "fumadocs-core/server"
import { Reader } from "#app/landing/agents/reader.tsx"
import { copy } from "#app/landing/content.ts"
import { Stage } from "#app/landing/ui/stage.tsx"
import { fine, Go, heavy, plate, Section } from "#app/landing/ui/story.tsx"
import { getPageComponents } from "../components"
import { docsLlms } from "../llms"
import { search } from "../search"
import { source } from "../source"
import { docsPage, docsSource, row, url } from "./markdown"

const { title, body } = copy.agents

type Server = Parameters<typeof registerSourceTools>[0]

/** an MCP server that only counts its tools */
class Tools {
  count = 0
  registerTool() {
    this.count++
  }
}

const files = ["/llms.txt", "/llms-full.txt"]

const shown = "/docs/ui/components/banner"

const guide = "/docs/cli/create-fumadocs-app"

async function countProviders() {
  const row = /^\| `--ai-chat <name>` +\|(.+)$/m.exec(await docsSource(guide))?.[1]
  const providers = row?.match(/`[^`]+`/g)
  if (!providers) throw new Error(`no --ai-chat option in ${guide}`)
  return providers.length
}

export async function Agents() {
  if (asMarkdown()) {
    const links: string[] = []
    for (const file of files) links.push(`[${file.slice(1)}](${url(file)})`)
    return row(copy.agents, links.join(", "))
  }

  const tools = new Tools()
  const server = tools as unknown as Server
  registerSourceTools(server, source, docsLlms)
  registerSearchTool(server, search)
  const page = docsPage(shown)
  if (page.type !== "docs") throw new Error(`no docs page at ${shown}`)
  const [markdown, { body: Mdx }, providers] = await Promise.all([
    docsLlms.page(page),
    page.data.load(),
    countProviders(),
  ])

  return (
    <Section
      id="agents"
      layout="portrait"
      title={title}
      body={body}
      metrics={[
        { value: tools.count, label: "MCP tools", href: "/docs/next/integrations/llms#mcp-server" },
        {
          value: providers,
          label: "AI chat providers",
          href: "/docs/next/integrations/llms#ask-ai",
        },
      ]}
      emblem={
        <>
          <path d="M52 16A36 36 0 0 0 52 88Z" fill="currentColor" />
          <path d="M60 34H81M60 46H85M60 58H85M60 70H81" {...heavy} />
          <path d="M52 4V100" {...fine} />
        </>
      }
      marks={{
        under: `${shown.slice(shown.lastIndexOf("/") + 1)}.md`,
        sides: ["get_page", "search"],
      }}
      closure={files.map((file, i) => (
        <Go key={file} href={file} tone={i === 0 ? "signal" : "ink"}>
          <span className={plate.code}>{file.slice(1)}</span>
        </Go>
      ))}
    >
      <Stage set="agents">
        <Reader
          path={`${shown}.md`}
          size={`${new TextEncoder().encode(markdown).length.toLocaleString("en")} B`}
          markdown={markdown}
          page={
            <div className="prose text-fd-foreground/90">
              <h1 className="text-[1.75em] font-semibold">{page.data.title}</h1>
              <p className="text-lg text-fd-muted-foreground">{page.data.description}</p>
              <Mdx components={getPageComponents(page)} />
            </div>
          }
        />
      </Stage>
    </Section>
  )
}
