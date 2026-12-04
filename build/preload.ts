import path from "node:path"
import { createMdxPlugin } from "fumadocs-mdx/bun"

const mdx = createMdxPlugin()
const publicDir = path.resolve("public")
/** the modules of macros: any TypeScript file */
const isMacroFilter = (filter: RegExp) => filter.test("/a.ts")

await Bun.plugin({
  name: "images",
  setup(build) {
    build.onResolve({ filter: /\.(png|jpe?g|webp)(\?.*)?$/ }, (args) => ({
      path: path.resolve(path.dirname(args.importer), args.path.replace(/\?.*$/, "")),
      namespace: "image",
    }))
    build.onLoad({ filter: /.*/, namespace: "image" }, async ({ path: file }) => {
      const { width, height } = await new Bun.Image(await Bun.file(file).bytes()).metadata()
      return {
        loader: "object",
        exports: { default: { src: file.replace(publicDir, ""), width, height } },
      }
    })
  },
})

await Bun.plugin({
  name: "typescript",
  setup(build) {
    build.onLoad(
      { filter: /[\\/]typescript[\\/]dist[\\/]api[\\/]syncChannel\.js$/ },
      async ({ path: file }) => {
        const code = await Bun.file(file).text()
        // it reads the file descriptors of the pipes of a child process, which Bun does not have: named pipes do
        const start = code.indexOf("this.child = spawn(exe, args, {")
        const end = code.indexOf("stdin.unref();", start) + "stdin.unref();".length
        if (start === -1 || end < start) throw new Error(`cannot find the pipes of ${file}`)
        return {
          loader: "js",
          contents: `${code.slice(0, start)}
          const dir = mkdtempSync(join(tmpdir(), 'tsc-'));
          const [input, output] = ['in', 'out'].map((name) => {
            execFileSync('mkfifo', [join(dir, name)]);
            return openSync(join(dir, name), 'r+');
          });
          // the ends of the child have one direction, it stops when this process does
          const ends = [openSync(join(dir, 'in'), 'r'), openSync(join(dir, 'out'), 'w')];
          this.child = spawn(exe, args, { stdio: [...ends, 'inherit'] });
          for (const end of ends) closeSync(end);
          rmSync(dir, { recursive: true });
          this.readFd = output;
          this.writeFd = input;
        ${code.slice(end)}
        import { execFileSync } from 'node:child_process';
        import { mkdtempSync, rmSync } from 'node:fs';
        import { tmpdir } from 'node:os';
        import { join } from 'node:path';`,
        }
      },
    )
  },
})

await Bun.plugin({
  name: "mdx",
  setup: (build) =>
    mdx.setup({
      ...build,
      onLoad({ filter }, load) {
        // Bun runs the first loader that matches, the one of macros would take `meta.ts` from the one of meta files
        return build.onLoad(
          {
            filter: isMacroFilter(filter)
              ? /^(?!.*(?:node_modules|macro_id=)).*\.[jt]sx?(?:\?.*)?$/
              : filter,
          },
          load,
        )
      },
    }),
})
