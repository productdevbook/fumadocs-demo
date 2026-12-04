import { llms } from "fumadocs-core/source"
import { defaultFramework, frameworks } from "#app/lib/framework.ts"
import { i18n } from "#app/lib/i18n.ts"
import { getSection } from "#app/lib/navigation.ts"
import { getPageComponents } from "./components"
import { type Page, source } from "./source"

async function renderPage(page: Page): Promise<string> {
  page =
    source.getPage(page.slugs, {
      language: page.locale,
      props: { components: getPageComponents(page) },
    }) ?? page
  if (page.type !== "docs" || !("getText" in page.data)) return ""

  const section = getSection(page.slugs[0])
  const framework = frameworks.find((item) => item.value === page.params?.framework)
  const category =
    {
      framework: `Fumadocs (Framework Mode${framework ? `, ${framework.name}` : ""})`,
      ui: "Fumadocs UI (the default theme of Fumadocs)",
      headless: "Fumadocs Core (the core library of Fumadocs)",
      mdx: "Fumadocs MDX (the built-in content source)",
      cli: "Fumadocs CLI (the CLI tool for automating Fumadocs apps)",
    }[section] ?? section

  return `# ${category}: ${page.data.title}
URL: ${page.url}
Source: https://raw.githubusercontent.com/fuma-nama/fumadocs/refs/heads/main/apps/docs/content/docs/${page.path}

${page.data.description ?? ""}

${await page.data.getText("processed")}`
}

/** a page is also part of the `llms-full.txt` files */
const rendered = new Map<string, Promise<string>>()

export const docsLlms = llms(source, {
  // generated API pages have no Markdown
  filter: (page) => page.type === "docs",
  section: (folder) => {
    // the frameworks have the same pages, `llms.txt` lists each as one line
    if (folder.root === "framework") return { collapse: true }
    // every folder, except the Framework group which has every framework
    return !folder.children.some((child) => child.type === "folder" && child.root)
  },
  renderPage(page) {
    let text = rendered.get(page.url)
    if (!text) {
      text = renderPage(page)
      rendered.set(page.url, text)
    }
    return text
  },
})

/** `llms-full.txt` has the pages of the default framework, the other frameworks have the same pages */
const frameworkNote = `Each page under \`/docs/${defaultFramework}\` has a version for every framework at \`/docs/<framework>\`, where \`<framework>\` is one of ${frameworks.map((item) => `\`${item.value}\``).join(", ")}.`

/** the text files by their path, for AI agents and the Copy Markdown button */
export async function* getTextFiles(): AsyncGenerator<[path: string, text: string]> {
  for (const path of await docsLlms.files()) {
    if (!/^(?:\/[^/]+)?\/docs/.test(path)) continue
    const response = await docsLlms.serve(path)
    if (response) yield [decodeURI(path), await response.text()]
  }

  const index = await docsLlms.serve("/llms.txt", i18n.defaultLanguage)
  if (index) yield ["/llms.txt", await index.text()]

  const pages: Promise<string>[] = []
  for (const page of source.getPages(i18n.defaultLanguage)) {
    const framework = page.params?.framework
    if (page.type === "docs" && (framework === undefined || framework === defaultFramework))
      pages.push(docsLlms.page(page))
  }
  yield ["/llms-full.txt", `> ${frameworkNote}\n\n${(await Promise.all(pages)).join("\n\n")}`]
}
