import type { HamurEvent } from "hamur/server"

interface AssetsBinding {
  fetch(url: URL): Promise<Response>
}

/** a file that `build/index.tsx` wrote: an asset of the Worker, or on disk when the pages are prerendered */
export async function readDocsFile(event: HamurEvent, file: string): Promise<Response | undefined> {
  const { pathname } = new URL(file, "http://assets/")
  const { ASSETS } = (event.runtime?.env ?? {}) as { ASSETS?: AssetsBinding }

  if (ASSETS) {
    const response = await ASSETS.fetch(new URL(`/_docs${pathname}`, "http://assets/"))
    return response.ok ? response : undefined
  }
  const local = Bun.file(`.data/docs${pathname}`)
  return (await local.exists()) ? new Response(local) : undefined
}
