"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Hairline at the top of the page while a navigation is in flight. Pages are prefetched, so it
 * normally never shows; it is there for slow connections, where a click would otherwise look ignored.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  // Remembering which page the click happened on lets arrival clear the bar without an effect.
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const active = pendingFrom === pathname;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey)
        return;
      const link = (event.target as Element).closest("a");
      if (!link || link.target === "_blank" || link.origin !== location.origin) return;
      if (link.pathname === location.pathname) return;
      // From here on, pages reached by a click play their entrance (see site.css).
      document.documentElement.dataset.navigated = "";
      setPendingFrom(location.pathname);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-bronze ${
        active ? "nav-progress" : "scale-x-0 opacity-0"
      }`}
    />
  );
}
