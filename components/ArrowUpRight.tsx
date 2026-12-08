import type { SVGProps } from "react";

/**
 * lucide-react's ArrowUpRight drawn as one path instead of two. The site renders
 * this arrow ~120 times per page, so the merged path removes that many nodes from
 * every hydration pass while keeping lucide's attributes, classes and geometry.
 */
export default function ArrowUpRight({
  size = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lucide lucide-arrow-up-right${className ? ` ${className}` : ""}`}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
    >
      <path d="M7 7h10v10M7 17 17 7" />
    </svg>
  );
}
