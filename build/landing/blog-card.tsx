import { Image } from "fumadocs-core/framework"
import Link from "fumadocs-core/link"
import type { BlogPost } from "../blog"

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={post.url}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-fd-card shadow-sm transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
    >
      {post.image && (
        <Image
          src={post.image}
          alt=""
          width={1200}
          height={630}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-4">
        <p className="font-medium">{post.title}</p>
        <p className="text-sm text-fd-muted-foreground empty:hidden">{post.description}</p>
        <div className="mt-auto flex flex-row items-center pt-4">
          {post.authors.map(
            (author) =>
              author.image && (
                <Image
                  key={author.name}
                  src={author.image}
                  alt={author.name}
                  title={author.name}
                  width={24}
                  height={24}
                  className="-ms-2 size-6 rounded-full border-2 border-fd-card first:ms-0 group-hover:border-fd-accent"
                />
              ),
          )}
          {post.date && (
            <time dateTime={post.date.toISOString()} className="ms-auto text-xs text-fd-primary">
              {dateFormat.format(post.date)}
            </time>
          )}
        </div>
      </div>
    </Link>
  )
}
