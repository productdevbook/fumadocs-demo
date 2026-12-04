import type { ReactNode } from "react"
import { SiteHomeLayout } from "#app/components/layouts/home.tsx"

export default function HomeLayout({ children }: { children?: ReactNode }) {
  return (
    <SiteHomeLayout className="dark:bg-neutral-950 dark:[--color-fd-background:var(--color-neutral-950)] [--color-fd-primary:var(--color-brand)]">
      {children}
    </SiteHomeLayout>
  )
}
