import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  solid: "bg-ink text-paper hover:bg-moss",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  light: "bg-paper text-ink hover:bg-linen",
};

export const buttonClass = (variant: keyof typeof variants = "solid") =>
  `group inline-flex h-13 shrink-0 items-center justify-center gap-3 rounded-full px-7 text-[0.75rem] font-medium uppercase tracking-[0.18em] whitespace-nowrap max-[379px]:gap-2 max-[379px]:px-5 max-[379px]:tracking-[0.1em] transition-[background-color,border-color,color,transform] duration-500 ease-soft active:scale-[0.98] ${variants[variant]}`;

export function ButtonLink({
  variant = "solid",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof variants }) {
  return (
    <Link className={`${buttonClass(variant)} ${className}`} {...props}>
      {children}
      <ArrowRightIcon
        size={16}
        className="transition-transform duration-500 ease-soft group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}

/** Quiet inline link with a drawn underline, for secondary actions next to a button. */
export function TextLink({ className = "", children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`group inline-flex items-center gap-2 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-ink ${className}`}
      {...props}
    >
      <span className="link-line">{children}</span>
      <ArrowRightIcon
        size={14}
        className="transition-transform duration-500 ease-soft group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}
