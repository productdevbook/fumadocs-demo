/** where this demo runs */
export const siteUrl = "https://fumadocs.hamur.dev"

/** the Open Graph image of a docs page, `build/public.ts` writes it */
export function getImageUrl(url: string) {
  return `/og${url.replace("/docs", "")}/image.webp`
}
