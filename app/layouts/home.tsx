import type { ReactNode } from "react"
import { SiteHomeLayout } from "#app/components/layouts/home.tsx"

export default function HomeLayout({ children }: { children?: ReactNode }) {
  return <SiteHomeLayout>{children}</SiteHomeLayout>
}
