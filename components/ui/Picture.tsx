import { media } from "@/lib/content";

type Props = {
  id: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Cap the largest candidate, e.g. cards never need the 1600px file. */
  maxWidth?: number;
};

/** Responsive image from the generated manifest: AVIF where built, WebP fallback, intrinsic size reserved. */
export default function Picture({ id, alt, sizes, className, priority, maxWidth = Infinity }: Props) {
  const entry = media(id);
  if (entry.kind === "vector") return <img className={className} src={entry.variants[0].src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" />;
  const pick = (format: string) => {
    const all = entry.variants.filter((v) => v.format === format);
    const capped = all.filter((v) => (v.width ?? 0) <= maxWidth);
    return capped.length ? capped : all.slice(0, 1);
  };
  const avif = pick("avif");
  const webp = pick("webp");
  const fallback = webp.at(-1)!;
  const set = (list: typeof webp) => list.map((v) => `${v.src} ${v.width}w`).join(", ");
  return (
    <picture>
      {avif.length > 0 && <source type="image/avif" srcSet={set(avif)} sizes={sizes} />}
      <source type="image/webp" srcSet={set(webp)} sizes={sizes} />
      <img
        className={className}
        src={fallback.src}
        width={entry.width}
        height={entry.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        draggable={false}
      />
    </picture>
  );
}
