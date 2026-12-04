import { dynamic } from "#app/lib/dynamic.tsx"

/** the figures of the 16.17 post, `build/blog-pages.tsx` names the originals after these */
export const blogFigures = {
  MarkdownLayer: dynamic(() =>
    import("../../../content/blog/v16-17/layer").then((mod) => mod.MarkdownLayer),
  ),
  Pipeline: dynamic(() =>
    import("../../../content/blog/v16-17/pipeline").then((mod) => mod.Pipeline),
  ),
  RenderToMarkdown: dynamic(() =>
    import("../../../content/blog/v16-17/render").then((mod) => mod.RenderToMarkdown),
  ),
  TableRecords: dynamic(() =>
    import("../../../content/blog/v16-17/search").then((mod) => mod.TableRecords),
  ),
  PerfChart: dynamic(() =>
    import("../../../content/blog/v16-17/perf").then((mod) => mod.PerfChart),
  ),
}
