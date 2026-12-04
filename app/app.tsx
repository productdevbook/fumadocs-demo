import { Outlet, useHead, useRoute } from "@hamur/adapter-react"
import { Provider, useLanguage } from "./components/provider.tsx"
import { cn } from "./lib/cn.ts"
import { getSection } from "./lib/navigation.ts"
import "./styles/global.css"

export default function App() {
  const { slug } = useRoute().params
  const section = getSection(Array.isArray(slug) ? slug[0] : undefined)
  useHead({
    htmlAttrs: { lang: useLanguage() },
    bodyAttrs: { class: cn(section, "relative flex min-h-screen flex-col") },
  })

  return (
    <Provider>
      <Outlet />
    </Provider>
  )
}
