import Image from "next/image";
import { images, type ImageSlot } from "@/content/images";

// Fills its (relatively positioned, sized) parent with the photo for a slot.
export default function Photo({
  slot,
  className = "",
  priority = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
}: {
  slot: ImageSlot;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const img = images[slot];
  return (
    <Image
      src={img.file}
      alt={img.alt}
      fill
      priority={priority}
      sizes={sizes}
      placeholder="blur"
      className={`object-cover ${className}`}
    />
  );
}
