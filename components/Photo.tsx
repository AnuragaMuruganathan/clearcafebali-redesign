import IMAGES from "@/lib/images.json";

export type PhotoId = keyof typeof IMAGES;

/** A photo from public/img: AVIF at several widths, WebP for older browsers. */
export function Photo({ id, alt, sizes, eager = false, className = "", style }: { id: string; alt: string; sizes: string; eager?: boolean; className?: string; style?: React.CSSProperties }) {
  const { w, h, widths } = IMAGES[id as PhotoId];
  return (
    <picture>
      <source type="image/avif" srcSet={widths.map((x) => `/img/${id}-${x}.avif ${x}w`).join(", ")} sizes={sizes} />
      <img src={`/img/${id}.webp`} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className={`size-full object-cover ${className}`} style={style} />
    </picture>
  );
}

const fetched = new Set<string>();
/** Fetches a photo early, for example while the pointer is on its tab. */
export function preload(id: string) {
  if (fetched.has(id)) return;
  fetched.add(id);
  new Image().src = `/img/${id}-${IMAGES[id as PhotoId].widths[1]}.avif`;
}
