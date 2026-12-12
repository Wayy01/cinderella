// A template is created afresh for every page, so its entrance animation replays on each
// navigation (see "Page entrance" in site.css). The outgoing page is simply replaced: keeping
// it on screen to fade out made old content linger over the new page.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
