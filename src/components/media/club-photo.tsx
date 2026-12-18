import Image from "next/image";
import { cn } from "cn";
import { getPhoto, type PhotoSlug } from "@/lib/photos";

type ClubPhotoProps = {
  slug: PhotoSlug;
  /** Responsive `sizes` hint. Always set this for layout-accurate downloads. */
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Override the curated focal point (CSS object-position). */
  focus?: string;
  alt?: string;
  quality?: number;
};

/**
 * Fills its (relatively positioned) parent with a curated club photograph,
 * using the stored focal point and a blurred placeholder while it loads.
 */
export function ClubPhoto({ slug, sizes, className, priority = false, focus, alt, quality = 75 }: ClubPhotoProps) {
  const photo = getPhoto(slug);
  return (
    <Image
      src={photo.src}
      alt={alt ?? photo.alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={quality}
      placeholder="blur"
      blurDataURL={photo.blurDataURL}
      className={cn("object-cover", className)}
      style={{ objectPosition: focus ?? photo.focus }}
    />
  );
}
