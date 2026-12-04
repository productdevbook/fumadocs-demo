import { type ComponentProps, type ComponentType, lazy, Suspense } from "react"

/** a component in its own chunk, `next/dynamic` of the original */
export function dynamic<C extends ComponentType<any>>(
  load: () => Promise<C>,
): ComponentType<ComponentProps<C>> {
  const Component = lazy(async () => ({ default: (await load()) as ComponentType<any> }))

  return function Dynamic(props) {
    return (
      <Suspense>
        <Component {...props} />
      </Suspense>
    )
  }
}
