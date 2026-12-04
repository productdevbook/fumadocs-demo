import { mkdirSync } from "node:fs"
import path from "node:path"
import { addPublicAssets, addTransform, createResolver, defineModule, useHamur } from "hamur/kit"
import { i18n } from "#app/lib/i18n.ts"

const root = createResolver(import.meta.url).resolve("..")
const data = path.join(root, ".data")

/** render the docs into `.data`, in a process of its own: it registers loaders that the app's build must not have */
async function compile() {
  const child = Bun.spawn(["bun", "--preload", "./build/preload.ts", "build/index.tsx"], {
    cwd: root,
    // React warns about the hooks of components that have no Markdown
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "inherit", "inherit"],
  })
  if ((await child.exited) !== 0) throw new Error("the docs did not compile, see above")
}

export default defineModule({
  meta: { name: "docs" },
  setup() {
    const hamur = useHamur()

    mkdirSync(path.join(data, "docs"), { recursive: true })
    addPublicAssets({ dir: path.join(data, "docs"), baseURL: "/_docs/" })
    mkdirSync(path.join(data, "public"), { recursive: true })
    addPublicAssets({ dir: path.join(data, "public") })
    addTransform({
      name: "story-controls",
      filter: { id: /\.story\.tsx$/ },
      transform: (_, { id }) => Bun.file(path.join(data, "stories", path.basename(id))).text(),
    })

    hamur.hooks.hook("ready", async () => {
      if (hamur.options.dev && !(await Bun.file(path.join(data, "docs/routes.json")).exists()))
        await compile()
    })
    hamur.hooks.hook("build:before", async () => {
      if (!hamur.options.dev) await compile()
    })
    hamur.hooks.hook("prerender:routes", async (routes) => {
      const pages: Record<string, string[]> = await Bun.file(
        path.join(data, "docs/routes.json"),
      ).json()
      for (const language of i18n.languages) for (const url of pages[language]) routes.add(url)
      for (const name of ["docs", "notebook", "spacious", "flux", "glass", "home"])
        routes.add(`/story/${name}`)
      const home: string[] = await Bun.file(path.join(data, "docs/home-routes.json")).json()
      for (const url of home) routes.add(url)
    })
  },
})
