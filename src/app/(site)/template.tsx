import { ViewTransition } from "react";

// A template is created afresh for every page, which is what lets the outgoing page fade
// while the incoming one rises in (styles under "Page transitions" in site.css).
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
