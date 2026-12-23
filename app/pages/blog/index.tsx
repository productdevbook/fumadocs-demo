import { read, useData, useHead } from "@hamur/adapter-react"
import Link from "fumadocs-core/link"
import type { PageMeta } from "hamur/app"
import { TagsIcon } from "lucide-react"
import { BlogCards } from "#app/components/blog/index.tsx"
import { Image } from "#app/components/image.tsx"
import BannerImage from "../../assets/blog-banner.webp?meta"
import { getBlog } from "#server"
import { blogHead } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export const reads = { blog: read(getBlog) }

export default function Page() {
  const { posts } = useData(reads).blog
  useHead(blogHead({ description: "Latest announcements of Fumadocs.", path: "/blog" }))

  return (
    <div className="mx-auto w-full max-w-page px-4 pb-12 md:py-12">
      <div className="relative dark mb-4 aspect-[3.2] p-8 z-2 md:p-12">
        <Image
          src={BannerImage}
          priority
          alt="banner"
          className="absolute inset-0 size-full -z-1 object-cover"
        />
        <h1 className="mb-4 text-3xl text-landing-foreground font-mono font-medium">
          Fumadocs Blog
        </h1>
        <p className="text-sm font-mono text-landing-foreground-200">
          Latest announcements of Fumadocs.
        </p>
        <Link
          href="/blog/tags"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border bg-fd-secondary/50 px-3 py-1.5 text-sm font-mono text-landing-foreground transition-colors hover:bg-fd-accent"
        >
          <TagsIcon className="size-4" />
          All Tags
        </Link>
      </div>
      <BlogCards posts={posts} />
    </div>
  )
}
