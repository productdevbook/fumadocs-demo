import type { ComponentProps } from "react"

export interface ImageFile {
  src: string
  width: number
  height: number
}

export interface ImageProps extends Omit<ComponentProps<"img">, "src"> {
  src?: string | ImageFile
  priority?: boolean
  fill?: boolean
  quality?: number
}

/** `next/image` of the original, without resizing: a file or the `?meta` import of one */
export function Image({ src, priority, fill, quality: _, ...props }: ImageProps) {
  const file = typeof src === "object" ? src : undefined

  return (
    <img
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      width={file?.width}
      height={file?.height}
      {...props}
      src={file ? file.src : (src as string | undefined)}
      style={
        fill
          ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...props.style }
          : props.style
      }
    />
  )
}
