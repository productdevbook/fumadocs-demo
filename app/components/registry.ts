import { Image } from "fumadocs-core/framework"
import Link from "fumadocs-core/link"
import * as twoslash from "fumadocs-twoslash/ui"
import * as accordion from "fumadocs-ui/components/accordion"
import * as banner from "fumadocs-ui/components/banner"
import * as codeblock from "fumadocs-ui/components/codeblock"
import * as files from "fumadocs-ui/components/files"
import * as heading from "fumadocs-ui/components/heading"
import * as imageZoom from "fumadocs-ui/components/image-zoom"
import { InlineTOC } from "fumadocs-ui/components/inline-toc"
import * as tabs from "fumadocs-ui/components/tabs"
import { TypeTable } from "fumadocs-ui/components/type-table"
import { UrlBar } from "../../content/docs/ui/components/url-bar"
import * as page from "../../content/docs/ui/layouts/toc-style"
import { WidthTrigger } from "../../content/docs/ui/width-trigger"
// @ts-expect-error -- the icon of AsyncAPI pages in the sidebar, the package does not export it
import { DirectionIcon } from "../../node_modules/@fumadocs/asyncapi/dist/ui/components/direction.js"
import { blogFigures } from "./blog/figures"
import { CopyButton } from "./copy-button"
import { DynamicCodeBlock, GraphView } from "./preview/lazy"
import { stories } from "./stories"
import * as hoverCard from "./ui/hover-card"

/**
 * The components that run in the browser, the `'use client'` modules of the original. The build keeps their names in
 * the content it renders, every other component runs at build time.
 */
export const components: Record<string, unknown> = {
  ...accordion,
  ...banner,
  ...codeblock,
  ...files,
  ...heading,
  ...imageZoom,
  ...tabs,
  ...twoslash,
  ...page,
  ...hoverCard,
  ...stories,
  ...blogFigures,
  InlineTOC,
  TypeTable,
  Image,
  Link,
  UrlBar,
  WidthTrigger,
  CopyButton,
  DynamicCodeBlock,
  GraphView,
  DirectionIcon,
}
