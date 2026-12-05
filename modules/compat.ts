import { addBunPlugin, addTransform, defineModule } from "hamur/kit"

export default defineModule({
  meta: { name: "compat" },
  setup() {
    addTransform({
      name: "css-escapes",
      target: "client",
      filter: { id: /\/global\.css$/ },
      // @hamur/fonts 0.0.2 reads the escaped quote of `.content-\[\'\'\]` as the start of a string
      transform: (code) => code.replaceAll("\\'", "\\27 "),
    })
    addTransform({
      name: "css-breakpoints",
      target: "client",
      filter: { id: /\/global\.css$/ },
      // Bun writes it as `max-width: calc(80rem - .001px)`, which browsers round: a 1280px frame would match both sides
      transform: (code) =>
        code.replace(/@media \(width < ([\w.]+)\)(?=\s*\{)/g, "@media not all and (min-width: $1)"),
    })
    addTransform({
      name: "css-supports",
      target: "client",
      filter: { id: /\/global\.css$/ },
      // Bun keeps only the first of two equal `@supports` in a rule, as Tailwind writes them for colors with opacity
      transform: (code) =>
        code.replace(/@supports \(color: color-mix\(in lab, red, red\)\) \{([^{}]*)\}/g, "$1"),
    })
    addTransform({
      name: "css-fonts",
      target: "client",
      filter: { id: /\/katex\.min\.css$/ },
      // hamur 0.0.2 makes a file only of a `url()` that starts with `./`, and writes the others into the CSS
      transform: (code) => code.replaceAll("url(fonts/", "url(./fonts/"),
    })
    addTransform({
      name: "hydrate-transition",
      target: "client",
      filter: { id: /@hamur\/adapter-react\/.*\/runtime\/client\.[jt]s$/ },
      // hamur 0.0.2 hydrates a page in one task. React pauses for the browser only in a transition, as Next does it
      transform: (code) =>
        `import { startTransition as hydrateLater } from "react"\n${code.replace(
          /\broot = hydrateRoot\((.*)\)$/m,
          "hydrateLater(() => { root = hydrateRoot($1) })",
        )}`,
    })
    addTransform({
      name: "wasm-module",
      target: "server",
      filter: { id: /@pierre\/highlights\/dist\/workerd\.js$/ },
      // Workers import a module from a .wasm file, Hamur asks for `?module`. Bun, which prerenders, imports its path
      transform: (code) =>
        code
          .replace("./highlights.wasm", "./highlights.wasm?module")
          .replace(
            "init(wasmModule)",
            `init(typeof wasmModule === "string" ? await WebAssembly.compile(await Bun.file(wasmModule).arrayBuffer()) : wasmModule)`,
          ),
    })
    addBunPlugin(
      {
        name: "wasm-file",
        setup(build) {
          // hamur 0.0.2 imports the file it copied next to the Worker, and does not resolve that import
          build.onResolve({ filter: /^\.\/wasm\/[^/]+\.wasm$/ }, ({ path }) => ({
            path,
            external: true,
          }))
        },
      },
      { client: false },
    )
  },
})
