import { useData } from "@hamur/adapter-react"
import type { Root } from "fumadocs-core/page-tree"
import { getLayoutTabs } from "fumadocs-ui/layouts/shared"
import { type CSSProperties, type ReactNode, useMemo } from "react"
import { AIChat } from "#app/components/chat/index.tsx"
import { toNode } from "#app/components/content.tsx"
import { baseOptions, linkItems } from "#app/components/layouts/shared.tsx"
import { ClientSpaciousLayout } from "#app/components/layouts/spacious.tsx"
import type { TreeData } from "#app/lib/content.ts"
import "katex/dist/katex.min.css"

export default function DocsLayout({ children }: { children?: ReactNode }) {
  const data = useData<TreeData>()
  const { tree, tabs } = useMemo(() => {
    const tree = toNode(data.tree) as unknown as Root
    const tabs = getLayoutTabs(tree, {
      transform(option, node) {
        // framework logos keep their colors
        const section = node.$id && data.sections[node.$id]
        if (!section) return option

        return {
          ...option,
          icon: (
            <div
              className="text-(--tab-color)"
              style={
                {
                  "--tab-color": `var(--${section}-color, var(--color-fd-foreground))`,
                } as CSSProperties
              }
            >
              {node.icon}
            </div>
          ),
        }
      },
    })
    return { tree, tabs }
  }, [data])

  return (
    <AIChat>
      <ClientSpaciousLayout
        {...baseOptions()}
        tree={tree}
        // just icon items
        links={linkItems.filter((item) => item.type === "icon")}
        tabs={tabs}
      >
        {children}
      </ClientSpaciousLayout>
    </AIChat>
  )
}
