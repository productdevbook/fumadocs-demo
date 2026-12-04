import { defineHandler, readBodyBytes } from "hamur/server"

/** the `servers` of `scalar.yaml` */
const origins = new Set(["https://galaxy.scalar.com", "https://void.scalar.com"])
const methods = new Set(["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD"])
const maxSize = 1024 * 1024

/** what the visitor's browser and Cloudflare add, the rest are the headers of the playground */
const privateHeaders =
  /^(?:cookie|host|origin|referer|connection|content-length|accept-encoding|user-agent|true-client-ip|x-real-ip|x-forwarded-.*|cf-.*|cdn-loop|sec-.*)$/

const refuse = (message: string, status: number) => Response.json(`[Proxy] ${message}`, { status })

/** the body of an answer, nothing when it is too large */
async function readLimited(response: Response): Promise<Uint8Array<ArrayBuffer> | undefined> {
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength
    // leaving the loop cancels the stream
    if (size > maxSize) return
    chunks.push(chunk)
  }
  const body = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    body.set(chunk, at)
    at += chunk.byteLength
  }
  return body
}

/** sends the requests of the OpenAPI playground to the servers of its schema, and to no other host */
export const proxy = defineHandler({
  route: "/api/proxy",
  method: "POST",
  raw: true,
  async handler(_, { event }) {
    const { request } = event
    const params = new URL(request.url).searchParams
    const url = URL.parse(params.get("url") ?? "")
    const method = (params.get("method") ?? "POST").toUpperCase()
    if (!url) return refuse("A `url` query parameter is required.", 400)
    if (!origins.has(url.origin)) return refuse(`The origin "${url.origin}" is not allowed.`, 400)
    if (!methods.has(method)) return refuse(`The method "${method}" is not allowed.`, 400)

    const headers = new Headers()
    for (const [name, value] of request.headers)
      if (!privateHeaders.test(name)) headers.set(name, value)
    const body = (await readBodyBytes(event)) as Uint8Array<ArrayBuffer> | undefined

    let response: Response
    let data: Uint8Array<ArrayBuffer> | undefined
    try {
      response = await fetch(url.origin + url.pathname + url.search, {
        method,
        headers,
        body: method === "GET" || method === "HEAD" || !body?.byteLength ? undefined : body,
        redirect: "manual",
        signal: AbortSignal.timeout(10_000),
      })
      if (response.status >= 300 && response.status < 400 && response.headers.has("location")) {
        await response.body?.cancel()
        return refuse("Redirects are not followed.", 502)
      }
      data = await readLimited(response)
    } catch {
      return refuse(`${url.origin} did not answer.`, 502)
    }
    if (!data) return refuse("The answer is too large.", 502)

    return new Response(data.byteLength > 0 ? data : null, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "text/plain",
        "content-security-policy": "sandbox",
        "x-content-type-options": "nosniff",
        "cache-control": "no-store",
      },
    })
  },
})
