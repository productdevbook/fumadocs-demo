import { addTransform, defineModule } from "hamur/kit"

export default defineModule({
  meta: { name: "compat" },
  setup() {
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
  },
})
