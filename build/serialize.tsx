import { Fragment, isValidElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { components } from "#app/components/registry.ts"
import type { SerializedElement } from "#app/lib/content.ts"

const names = new Map<unknown, string>(
  Object.entries(components).map(([name, component]) => [component, name]),
)

/** name a component of the registry that its module does not export */
export function name(component: unknown, value: string) {
  names.set(component, value)
}

const attributes: Record<string, string> = { class: "className", for: "htmlFor" }

/** an element as plain HTML, for icons: their components would ship every icon the docs use */
function markup(element: ReactNode): SerializedElement {
  const [, tag, attrs, html] =
    /^<(\w+)([^>]*)>(.*)<\/\1>$/s.exec(renderToStaticMarkup(element)) ?? []
  if (!tag) throw new Error("an icon must render one element")
  const props: Record<string, unknown> = { dangerouslySetInnerHTML: { __html: html } }
  for (const [, name, value] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) {
    const key = /^(aria|data)-/.test(name)
      ? name
      : name.replace(/-(\w)/g, (_, c) => c.toUpperCase())
    props[attributes[key] ?? key] = value
  }
  return { $: tag, p: props }
}

const hasNoKey = (item: unknown) =>
  typeof item === "object" && item !== null && "$" in item && !("k" in item)

/** static children in a list, React expects keys of them otherwise */
const fragment = (children: unknown): SerializedElement => ({ $: "", p: { children } })

/**
 * The output of server components as data: elements of the registry keep their name, the other components run here.
 */
export async function serialize(value: unknown, at = "root"): Promise<unknown> {
  value = await value
  if (value === undefined || value === null || typeof value !== "object") {
    if (typeof value !== "function") return value
    const name = names.get(value)
    if (!name) throw new Error(`a function cannot be sent to the browser: ${at}`)
    return { $c: name }
  }
  if (Array.isArray(value)) {
    const items = await Promise.all(value.map((item, i) => serialize(item, `${at}[${i}]`)))
    return items.map((item) => (Array.isArray(item) && item.some(hasNoKey) ? fragment(item) : item))
  }
  if (value instanceof Date) return value.toISOString()

  if (isValidElement<Record<string, unknown>>(value)) {
    const { type, props, key } = value
    let tag: string | undefined
    if (typeof type === "string") tag = type
    else if (type === Fragment) tag = ""
    else if (names.has(type)) tag = `#${names.get(type)}`
    else if (typeof type === "function") {
      const label = `${at} > ${type.name}`
      const out = await (type as (props: unknown) => unknown)(props)
      const child = await serialize(out, label)
      // the key of a component is the one of what it renders
      if (key !== null) return { ...fragment(child), k: key }
      return Array.isArray(child) ? fragment(child) : child
    } else return markup(value)

    const p = (await serializeProps(props, `${at} > ${tag || "Fragment"}`)) as Record<
      string,
      unknown
    >
    return key === null ? { $: tag, p } : { $: tag, p, k: key }
  }

  if (names.has(value)) return { $c: names.get(value) }
  return serializeProps(value as Record<string, unknown>, at)
}

async function serializeProps(props: Record<string, unknown>, at: string) {
  const entries = await Promise.all(
    Object.entries(props).map(
      async ([key, value]) => [key, await serialize(value, `${at}.${key}`)] as const,
    ),
  )
  return Object.fromEntries(entries.filter(([, value]) => value !== undefined))
}
