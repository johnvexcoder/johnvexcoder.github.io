import Link from "next/link";
import type { ComponentProps } from "react";

/** Internal link that is fetched on click instead of prefetched while merely visible. */
export default function A(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}
