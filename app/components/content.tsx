import { type ElementType, Fragment, type ReactNode } from "react"
import { jsx, jsxs } from "react/jsx-runtime"
import type { SerializedElement, SerializedNode } from "#app/lib/content.ts"
import { components } from "./registry"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** the React nodes of what the build rendered */
export function toNode(value: SerializedNode, from = components): ReactNode {
  return revive(value, from) as ReactNode
}

function revive(value: unknown, components: Record<string, unknown>): unknown {
  if (Array.isArray(value)) return value.map((item) => revive(item, components))
  if (!isRecord(value)) return value
  if (typeof value.$c === "string") return components[value.$c]
  if (typeof value.$ !== "string") return reviveProps(value, components)

  const { $: name, p, k } = value as unknown as SerializedElement
  const type =
    name === "" ? Fragment : name[0] === "#" ? (components[name.slice(1)] as ElementType) : name
  const props = reviveProps(p, components)
  return Array.isArray(props.children)
    ? jsxs(type as ElementType, props, k)
    : jsx(type as ElementType, props, k)
}

function reviveProps(props: Record<string, unknown>, components: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const key in props) out[key] = revive(props[key], components)
  return out
}
