import Link from "fumadocs-core/link"
import { buttonVariants } from "fumadocs-ui/components/ui/button"

/** stands for a page that is not ported yet */
export function Placeholder({ title, href }: { title: string; href: string }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="text-fd-muted-foreground">This page is not part of the demo yet.</p>
      <div className="flex gap-2">
        <Link href="/docs" className={buttonVariants()}>
          Open the docs
        </Link>
        <Link
          href={`https://www.fumadocs.dev${href}`}
          external
          className={buttonVariants({ variant: "secondary" })}
        >
          See the original
        </Link>
      </div>
    </main>
  )
}
