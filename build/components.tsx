import Link from "fumadocs-core/link"
import { findSiblings, type Item } from "fumadocs-core/page-tree"
import { asMarkdown } from "fumadocs-core/server"
import { PathUtils } from "fumadocs-core/source"
import * as Twoslash from "fumadocs-twoslash/ui"
import { Banner } from "fumadocs-ui/components/banner"
import { Callout } from "fumadocs-ui/components/callout"
import { Card, Cards } from "fumadocs-ui/components/card"
import { TypeTable } from "fumadocs-ui/components/type-table"
import type { ComponentProps, FC } from "react"
import { Wrapper } from "#app/components/preview/wrapper.tsx"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "#app/components/ui/hover-card.tsx"
import { AgentInstructions } from "./agent-instructions"
import { Customization } from "./customization"
import { Installation } from "./installation"
import { getMDXComponents } from "./mdx"
import { Mermaid } from "./mermaid"
import { frameworkLink } from "./remark-framework-links"
import { type Page, source } from "./source"

/** the MDX components of a docs page, for its content and its Markdown */
export function getPageComponents(page: Page) {
  const framework = page.params?.framework
  function resolveLink(href: string) {
    // links are written against the default language
    const found = source.getPageByHref((framework && frameworkLink(href, framework)) || href, {
      dir: PathUtils.dirname(page.path),
    })
    if (!found) return
    const target = source.getPage(found.page.slugs, page.locale) ?? found.page

    return {
      page: target,
      href: found.hash ? `${target.url}#${found.hash}` : target.url,
    }
  }

  return getMDXComponents({
    ...Twoslash,
    a({ href, ...props }) {
      const found = href ? resolveLink(href) : undefined
      if (!found) return <Link href={href} {...props} />

      return (
        <HoverCard>
          <HoverCardTrigger href={found.href} {...props}>
            {props.children}
          </HoverCardTrigger>
          <HoverCardContent className="text-sm">
            <p className="font-medium">{found.page.data.title}</p>
            <p className="text-fd-muted-foreground">{found.page.data.description}</p>
          </HoverCardContent>
        </HoverCard>
      )
    },
    Card: ({ href, ...props }) => (
      <Card href={href && (resolveLink(href)?.href ?? href)} {...props} />
    ),
    Banner,
    Mermaid,
    TypeTable,
    Wrapper,
    blockquote: Callout as unknown as FC<ComponentProps<"blockquote">>,
    DocsCategory({ url = page.url }: { url?: string }) {
      const items: Item[] = []
      for (const item of findSiblings(source.getPageTree(page.locale), url)) {
        if (item.type === "page") items.push(item)
        else if (item.type === "folder" && item.index) items.push(item.index)
      }

      if (asMarkdown())
        return (
          <ul>
            {items.map((item) => (
              <li key={item.url}>
                <a href={item.url}>{item.name}</a>
                {item.description && <>: {item.description}</>}
              </li>
            ))}
          </ul>
        )

      return (
        <Cards>
          {items.map((item) => (
            <Card key={item.url} title={item.name} href={item.url}>
              {item.description}
            </Card>
          ))}
        </Cards>
      )
    },
    Installation,
    Customization,
    AgentInstructions,
  })
}
