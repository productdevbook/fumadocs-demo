import { type ElementType, Fragment, type ReactNode } from "react"
import { jsx, jsxs } from "react/jsx-runtime"
import type { SerializedElement, SerializedNode } from "#app/lib/content.ts"
import { components } from "./registry"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** the React nodes of what the build rendered */
export function toNode(value: SerializedNode): ReactNode {
  return revive(value) as ReactNode
}

function revive(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(revive)
  if (!isRecord(value)) return value
  if (typeof value.$c === "string") return components[value.$c]
  if (typeof value.$ !== "string") return reviveProps(value)

  const { $: name, p, k } = value as unknown as SerializedElement
  const type =
    name === "" ? Fragment : name[0] === "#" ? (components[name.slice(1)] as ElementType) : name
  const props = reviveProps(p)
  return Array.isArray(props.children)
    ? jsxs(type as ElementType, props, k)
    : jsx(type as ElementType, props, k)
}

function reviveProps(props: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const key in props) out[key] = revive(props[key])
  return out
}
