import type { HamurEvent } from "hamur/server"

interface AssetsBinding {
  fetch(url: URL): Promise<Response>
}

/** a file of `.data`: an asset of the Worker, or on disk when the pages are prerendered */
async function read(event: HamurEvent, url: string, local: string): Promise<Response | undefined> {
  const { ASSETS } = (event.runtime?.env ?? {}) as { ASSETS?: AssetsBinding }

  if (ASSETS) {
    const response = await ASSETS.fetch(new URL(url, "http://assets/"))
    return response.ok ? response : undefined
  }
  const file = Bun.file(local)
  return (await file.exists()) ? new Response(file) : undefined
}

/** a file that `build/index.tsx` wrote */
export function readDocsFile(event: HamurEvent, file: string): Promise<Response | undefined> {
  const { pathname } = new URL(file, "http://assets/")
  return read(event, `/_docs${pathname}`, `.data/docs${pathname}`)
}

/** a file that `build/public.ts` wrote, by its path on this site */
export function readPublicFile(event: HamurEvent, file: string): Promise<Response | undefined> {
  const { pathname } = new URL(file, "http://assets/")
  return read(event, pathname, `.data/public${pathname}`)
}
