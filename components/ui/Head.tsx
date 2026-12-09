import type { ReactNode } from "react";

type Props = { label: string; title: ReactNode; children?: ReactNode; split?: boolean; as?: "h1" | "h2"; id?: string };

/** Section heading: label wired to a hairline that carries one signal the first time it is seen. */
export default function Head({ label, title, children, split, as: Tag = "h2", id }: Props) {
  return (
    <header className={split ? "head head--split" : "head"} data-watch>
      <p className="trace">
        <span className="label">{label}</span>
        <i aria-hidden="true" />
      </p>
      <Tag id={id}>{title}</Tag>
      {children && <div className="lede">{children}</div>}
    </header>
  );
}
