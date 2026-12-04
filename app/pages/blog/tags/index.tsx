import { useData } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import {
  BlogBackLink,
  BlogDescription,
  BlogHeader,
  BlogTagCards,
  BlogTitle,
} from "#app/components/blog/index.tsx"
import type { BlogIndexData } from "#app/lib/blog.ts"

export const meta = { layout: "home" } satisfies PageMeta

export default function Page() {
  const { tags } = useData<BlogIndexData>()

  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-4 py-12">
      <BlogHeader>
        <BlogBackLink href="/blog" />
        <BlogTitle>All Tags</BlogTitle>
        <BlogDescription>{tags.length} tags in total.</BlogDescription>
      </BlogHeader>
      <BlogTagCards tags={tags} />
    </div>
  )
}
