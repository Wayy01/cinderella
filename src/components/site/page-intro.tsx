import type { ComponentProps } from "react";
import { SplitWords } from "./split-words";

/** Opening block of the inner pages: label, large title, and a lead set off to the right. */
export function PageIntro({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: ComponentProps<typeof SplitWords>["parts"];
  lead: string;
}) {
  return (
    <section className="shell pt-32 pb-14 lg:pt-48 lg:pb-24">
      <p className="eyebrow animate-fade">{eyebrow}</p>
      <h1 className="display-xl mt-6">
        <SplitWords load parts={title} />
      </h1>
      <div className="mt-8 grid lg:mt-12 lg:grid-cols-12">
        <p className="lead max-w-[38rem] animate-fade [animation-delay:500ms] lg:col-span-6 lg:col-start-4">
          {lead}
        </p>
      </div>
    </section>
  );
}
