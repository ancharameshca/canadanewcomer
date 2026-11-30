import { images } from "@/content/images";

// Shows the photo for a slot, or a calm brand-coloured placeholder until one is added
// (see src/content/images.ts).
const tones = [
  "from-[#1a6db5] to-[#0f4c81]",
  "from-[#2f7fbf] to-[#1a5b93]",
  "from-[#b5621a] to-[#7d4312]",
  "from-[#3b6f8f] to-[#24485e]",
];

export default function Photo({
  slot,
  className = "",
  tone = 0,
}: {
  slot: keyof typeof images;
  className?: string;
  tone?: number;
}) {
  const img = images[slot];
  if (img?.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img.src} alt={img.alt} className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={img?.alt ?? ""}
      className={`h-full w-full bg-gradient-to-br ${tones[tone % tones.length]} ${className}`}
    />
  );
}
