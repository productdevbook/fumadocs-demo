import { type ReactElement, useState } from 'react';
import { cn } from '#app/lib/cn.ts';
import { buttonVariants } from '#app/components/ui/button.tsx';

export function WidthTrigger(): ReactElement {
  const [enabled, setEnabled] = useState(false);

  return (
    <button
      type="button"
      className={cn(buttonVariants({ variant: 'secondary' }))}
      onClick={() => {
        setEnabled((prev) => !prev);
      }}
    >
      {enabled ? <style>{`:root { --fd-layout-width: 1400px; }`}</style> : null}
      Trigger Width:
      <span className="ms-1.5 text-fd-muted-foreground">{enabled ? '1400px' : 'default'}</span>
    </button>
  );
}
