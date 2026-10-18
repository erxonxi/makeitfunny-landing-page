import Image from "next/image";
import type { Img } from "@/lib/content/types";

type Props = {
  img: Img;
  sizes: string;
  priority?: boolean;
  /** "eager" for pages meant to be printed: lazy images may be missing on paper. */
  loading?: "eager" | "lazy";
  className?: string;
  style?: React.CSSProperties;
};

/** next/image for both bundled photos (with blur placeholder) and CMS uploads. */
export default function Photo({
  img,
  sizes,
  priority,
  loading,
  className,
  style,
}: Props) {
  return (
    <Image
      src={img.src}
      alt={img.alt}
      width={img.width}
      height={img.height}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : loading}
      className={className}
      style={style}
      placeholder={typeof img.src === "object" ? "blur" : "empty"}
    />
  );
}
