import { dynamic } from "#app/lib/dynamic.tsx"

export const DynamicCodeBlock = dynamic(() =>
  import("./dynamic-codeblock.tsx").then((res) => res.default),
)
export const GraphView = dynamic(() =>
  import("#app/components/graph-view.tsx").then((res) => res.GraphView),
)
