import { headingBreak } from "#app/lib/heading.ts"
import { getSection } from "#app/lib/navigation.ts"
import type { Page } from "../source"

// a sheet at the size a feed shows it
const paper = "#cfcdc6"
const ink = "#191917"
const muted = "#4f4e4a"
const signal = "hsl(41, 100%, 40%)"
const margin = { x: 32, y: 28 }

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

/** the card that the Open Graph image of a docs page shows, with a title of two lines */
export function SocialCard({ page }: { page: Page }) {
  const { title = "", description } = page.data
  const at = headingBreak(title)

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
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", flex: 1, gap: 32, borderTop: `1.5px solid ${ink}` }}>
        <div
          style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, paddingTop: 24 }}
        >
          <p
            style={{
              fontFamily: "'Noto Serif Display'",
              fontSize: 46,
              fontWeight: 600,
              letterSpacing: "-0.012em",
              margin: 0,
              lineHeight: 1.04,
              whiteSpace: "pre",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title.slice(0, at)}
            <span style={{ fontStyle: "italic" }}>
              {"\n"}
              {title.slice(at + 1)}
            </span>
          </p>
          {description && (
            <p
              style={{
                margin: 0,
                marginTop: 16,
                fontSize: 17,
                lineHeight: 1.42,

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
        fumadocs.dev{page.url}
      </span>
    </div>
  )
}
