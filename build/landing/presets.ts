import type { Preset } from "#app/landing/hero/screen.ts"

const names = {
  neutral: "Neutral",
  black: "Black",
  vitepress: "VitePress",
  dusk: "Dusk",
  catppuccin: "Catppuccin",
  ocean: "Ocean",
  purple: "Purple",
  solar: "Solar",
  emerald: "Emerald",
  ruby: "Ruby",
  aspen: "Aspen",
  shadcn: "shadcn/ui",
}

export function loadPresets(): Promise<Preset[]> {
  return Promise.all(
    Object.entries(names).map(async ([id, name]) => {
      const css = await Bun.file(`node_modules/fumadocs-ui/css/${id}.css`).text()
      return { id, name, css: css.replace(/@theme(?: static)?(?= *\{)/g, ":root") }
    }),
  )
}
