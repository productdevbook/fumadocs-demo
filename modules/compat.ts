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
