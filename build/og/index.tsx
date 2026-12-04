import { measure, type RenderOptions, render } from "takumi-js"
import { type GoogleFontFamily, googleFonts } from "takumi-js/helpers"
import { headingBreak } from "#app/lib/heading.ts"
import { getSection } from "#app/lib/navigation.ts"
import { siteUrl } from "#app/lib/site.ts"
import { type Page, source } from "../source"

// a sheet at the size a feed shows it, printed at 2x, so the landing's measures carry over
const paper = "#cfcdc6"
const ink = "#191917"
const muted = "#4f4e4a"
/** the signal: the docs' primary, `--framework-color` in `app/global.css` */
const signal = "hsl(41, 100%, 40%)"
const sheet = { width: 600, height: 315 }
const margin = { x: 32, y: 28 }

const didone = {
  name: "Noto Serif Display",
  weight: 600,
  style: ["normal", "italic"],
} satisfies GoogleFontFamily

/** per language, as Han glyphs differ between Chinese and Japanese */
interface Faces {
  serif: string
  sans: string
}

const cjk: Record<string, Faces> = {
  ja: { serif: "Noto Serif JP", sans: "Noto Sans JP" },
  "zh-TW": { serif: "Noto Serif TC", sans: "Noto Sans TC" },
}

// Geist is built into Takumi
const mono = {
  name: "JetBrains Mono",
  data: await Bun.file(new URL("./JetBrainsMono-Regular.ttf", import.meta.url)).arrayBuffer(),
  weight: 400,
}
const latin = await googleFonts([didone])

/**
 * CJK faces come cut to the text of the pages: one file a face, where the unicode-range subsets of a
 * script take dozens of downloads.
 */
async function loadFonts(locale: string | undefined) {
  const faces = locale ? cjk[locale] : undefined
  if (!faces) return [mono, ...latin]

  let text = ""
  for (const { data } of source.getPages(locale))
    text += (data.title ?? "") + (data.description ?? "")
  const script = await googleFonts({
    families: [
      { name: faces.serif, weight: 600 },
      { name: faces.sans, weight: 400 },
    ],
    baseUrl: `https://fonts.googleapis.com/css2?text=${encodeURIComponent([...new Set(text)].join(""))}`,
  })
  return [mono, ...latin, ...script]
}

const fonts = new Map<string | undefined, ReturnType<typeof loadFonts>>()

function stack(family: string, locale: string | undefined, face: keyof Faces) {
  const fallback = locale && cjk[locale]?.[face]
  return fallback ? `'${family}', '${fallback}'` : `'${family}'`
}

const readout = {
  fontFamily: "JetBrains Mono",
  fontSize: 11,
  lineHeight: "16px",
  letterSpacing: "0.01em",
  fontVariantLigatures: "none",
} as const

/** at any `size`, the strokes keep the pens' widths */
function Moon({ size }: { size: number }) {
  const unit = 104 / size
  return (
    <svg width={size} height={size} viewBox="0 0 104 104">
      <defs>
        <clipPath id="moon">
          <circle cx={52} cy={52} r={32} />
        </clipPath>
      </defs>
      <circle cx={52} cy={52} r={47} fill="none" stroke={ink} strokeWidth={1.5 * unit} />
      <circle cx={38} cy={38} r={32} fill={ink} clipPath="url(#moon)" />
      <circle cx={52} cy={52} r={32} fill="none" stroke={ink} strokeWidth={3 * unit} />
    </svg>
  )
}

function Corners({ width, height }: { width: number; height: number }) {
  const x = width - 1
  const y = height - 1
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, opacity: 0.45 }}
    >
      <path
        d={`M1 13V1H13M${x - 12} 1H${x}V13M${x} ${y - 12}V${y}H${x - 12}M13 ${y}H1V${y - 12}`}
        fill="none"
        stroke={ink}
        strokeWidth={1.5}
      />
    </svg>
  )
}

function Sign({ size }: { size: number }) {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Corners width={size} height={size} />
      <Moon size={size * 0.75} />
    </div>
  )
}

function Perforation() {
  return (
    <div
      style={{
        height: 1.5,
        flexShrink: 0,
        opacity: 0.45,
        backgroundImage: `repeating-linear-gradient(to right, ${ink} 0 6px, transparent 6px 11px)`,
      }}
    />
  )
}

const sign = 152
const gap = 32
const column = sheet.width - 2 * margin.x - sign - gap

async function generate(page: Page, fonts: RenderOptions["fonts"]) {
  const { title = "", description } = page.data
  const { url, locale } = page
  const style = {
    fontFamily: stack(didone.name, locale, "serif"),
    fontSize: 46,
    fontWeight: 600,
    letterSpacing: "-0.012em",
  } as const
  // A title is a name, unlike the landing's sentences: one line where it fits at the headings'
  // size, else the headings' two lines.
  const { width } = await measure(<span style={{ ...style, whiteSpace: "nowrap" }}>{title}</span>, {
    fonts,
  })
  const at = width > column ? headingBreak(title) : title.length
  // the second line in the italic, which the CJK faces don't have
  const italic = !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(title)

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: `${margin.y}px ${margin.x}px`,
        backgroundColor: paper,
        color: ink,
        fontFamily: stack("Geist", locale, "sans"),
      }}
    >
      <div style={{ display: "flex", flex: 1, gap, borderTop: `1.5px solid ${ink}` }}>
        <div
          style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, paddingTop: 24 }}
        >
          {/* two lines shrink alike to fit, down to the smallest size that still leads the prose,
              28 px; past it, each line ends in an ellipsis */}
          <p
            style={{
              ...style,
              margin: 0,
              lineHeight: 1.04,
              whiteSpace: "pre",
              textFit: "shrink consistent 61%",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title.slice(0, at)}
            {at < title.length && (
              <span style={{ fontStyle: italic ? "italic" : "normal" }}>
                {"\n"}
                {title.slice(at + 1)}
              </span>
            )}
          </p>
          {description && (
            <p
              style={{
                margin: 0,
                marginTop: 16,
                fontSize: 17,
                lineHeight: 1.42,
                lineClamp: 2,
                textWrap: "pretty",
              }}
            >
              {description}
            </p>
          )}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            // the frame's top on the title's cap height
            paddingTop: 7,
          }}
        >
          <span style={{ ...readout, color: muted }}>{getSection(page.slugs[0])}</span>
          <Sign size={sign} />
          <span
            style={{
              color: signal,
              fontFamily: "Geist",
              fontWeight: 700,
              fontSize: 24,
              lineHeight: 1,
              letterSpacing: "-0.055em",
            }}
          >
            Fumadocs
          </span>
        </div>
      </div>
      <Perforation />
      <span
        style={{
          ...readout,
          marginTop: 10,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {new URL(siteUrl).host}
        {url}
      </span>
    </div>
  )
}

function getFonts(locale: string | undefined) {
  let loaded = fonts.get(locale)
  if (!loaded) {
    loaded = loadFonts(locale)
    fonts.set(locale, loaded)
  }
  return loaded
}

/** the markup of the Open Graph image of a page */
export async function imageCard(page: Page) {
  return generate(page, await getFonts(page.locale))
}

/** the Open Graph image of a page */
export async function renderImage(page: Page): Promise<Uint8Array> {
  return render(await imageCard(page), {
    width: sheet.width * 2,
    height: sheet.height * 2,
    devicePixelRatio: 2,
    format: "webp",
    fonts: await getFonts(page.locale),
  })
}
