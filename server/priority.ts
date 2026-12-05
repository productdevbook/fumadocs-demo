import { definePlugin } from "hamur/server"

/**
 * Browsers fetch a `modulepreload` as early as the stylesheets. The pages are readable before they run scripts, so those
 * wait for the CSS and the fonts, as the `async` scripts of the original do.
 */
export const scriptPriority = definePlugin(({ hooks }) => {
  hooks.hook("render:html", (parts) => {
    parts.head = parts.head.map((tag) =>
      tag.replace('<link rel="modulepreload"', '<link rel="modulepreload" fetchpriority="low"'),
    )
  })
})
