import { asMarkdown } from "fumadocs-core/server"
import { Agents } from "./agents"
import { Colophon } from "./colophon"
import { Details } from "./details"
import { Features } from "./features"
import { Generate } from "./generate"
import { Hero } from "./hero"
import { Layers } from "./layers"
import { Proof } from "./proof"
import { Stack } from "./stack"
import { Start } from "./start"
import { Write } from "./write"

export function Landing() {
  // in the order a first-time visitor asks about them
  const sections = (
    <>
      <Hero />
      <Features />
      <Write />
      <Layers />
      <Stack />
      <Generate />
      <Agents />
      <Details />
      <Proof />
      <Start />
      <Colophon />
    </>
  )

  if (asMarkdown()) return sections
  return <div className="pb-(--section)">{sections}</div>
}
