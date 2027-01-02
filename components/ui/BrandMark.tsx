import mark from "@/lib/brand-mark.json";

/** The logo: the code symbol </> drawn as one continuous line. The name beside it is the accessible text. */
export default function BrandMark() {
  return (
    <svg className="brand__mark" viewBox={mark.viewBox} aria-hidden="true">
      <path className="brand__brackets" d={mark.brackets} />
      <path className="brand__slash" d={mark.slash} strokeWidth={mark.width} pathLength={1} />
    </svg>
  );
}
