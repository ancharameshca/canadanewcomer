// Photo slots for the New2Calgary pages.
//
// The Airo design used Getty stock photos licensed only for GoDaddy-hosted sites, so they
// are not copied here. Each slot shows a coloured placeholder until you add a photo you
// have the rights to use:
//   1. Put the file in public/images/ (for example public/images/hero.jpg)
//   2. Set the slot below to its path, for example  hero: "/images/hero.jpg"
// Good free sources: your own photos, Unsplash, Pexels (check each licence).

export const images: Record<string, { src: string | null; alt: string }> = {
  hero: { src: null, alt: "Calgary skyline at golden hour" },
  housing: { src: null, alt: "Calgary neighbourhood from above" },
  schools: { src: null, alt: "Children in a classroom" },
  jobs: { src: null, alt: "Colleagues at work" },
  events: { src: null, alt: "Friends at a community festival" },
  recreation: { src: null, alt: "Calgary skyline and river pathway" },
  settlement: { src: null, alt: "Newcomer completing registration at a service counter" },
  prPathway: { src: null, alt: "Canadian permanent residency application documents" },
};
