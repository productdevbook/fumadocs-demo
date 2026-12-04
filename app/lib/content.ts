import type { TOCItemType } from "fumadocs-core/toc"

/** an element that the build rendered, see `build/serialize.tsx` */
export interface SerializedElement {
  /** a tag, `#` and the name of a component of the registry, or nothing for a fragment */
  $: string
  p: Record<string, unknown>
  k?: string
}

/** what `serialize()` makes of a `ReactNode` */
export type SerializedNode = unknown

interface PageBase {
  url: string
  title: string
  description?: string
  /** the URL of the page in each language */
  languages: Record<string, string>
}

export interface DocsPageData extends PageBase {
  type: "docs"
  toc: (Omit<TOCItemType, "title"> & { title: SerializedNode })[]
  preview?: SerializedNode
  body: SerializedNode
  lastModified?: string
  githubPath: string
}

export interface ApiPageData extends PageBase {
  type: "openapi" | "asyncapi" | "graphql"
  props: Record<string, unknown>
}

export type PageData = DocsPageData | ApiPageData

export interface TreeData {
  /** a page tree with serialized names and icons */
  tree: SerializedNode
  /** the section of each root folder that has a color, by its `$id` */
  sections: Record<string, string>
}
