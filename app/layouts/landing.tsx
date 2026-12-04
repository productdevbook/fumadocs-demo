import type { ReactNode } from "react"
import { SiteHomeLayout } from "#app/components/layouts/home.tsx"
import "#app/landing/landing.css"

export default function LandingLayout({ children }: { children?: ReactNode }) {
  return (
    // the navbar's content edge on the grid's: its own 16px padding outside it
    <SiteHomeLayout className="landing overflow-x-clip selection:bg-orange selection:text-on-orange [--fd-layout-width:calc(min(100vw-2*var(--gutter),var(--max))+32px)]">
      {children}
    </SiteHomeLayout>
  )
}
