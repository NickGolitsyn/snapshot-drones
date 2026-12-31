export const SERVICE_SLUGS = [
  "photography",
  "cinematic",
  "fpv",
  "inspections",
  "custom",
] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];
export const services: Record<
  ServiceSlug,
  { name: string; description: string; image: string; alt: string; video?: string }
> = {
  photography: {
    name: "Aerial Photography",
    description:
      "Show how your property, farm or venue fits into the landscape. I’ll capture wide views and closer details for listings, websites and campaigns.",
    image: "/work/0.webp",
    alt: "Country house and outbuildings seen from above",
  },
  cinematic: {
    name: "Cinematic Videography",
    description:
      "Take viewers from a sweeping view of the landscape to the people at the heart of your story. I film businesses, destinations, weddings and events.",
    image: "/work/cinematic.jpg",
    video: "/work/cinematic.mp4",
    alt: "Flying along a mountain stream towards a peak reflected in the water",
  },
  fpv: {
    name: "FPV Flythroughs",
    description:
      "Give people a first-person tour before they visit. A continuous flight can lead them through your restaurant, gym, hotel or event space.",
    image: "/film.jpg",
    video: "/hero-video.mp4",
    alt: "Approaching the entrance of a country house during a flythrough",
  },
  inspections: {
    name: "Inspections",
    description:
      "Get detailed photos and video of roofs, gutters and hard-to-reach structures for you or your surveyor to review.",
    image: "/work/2.webp",
    alt: "Close aerial view of a roof and chimney",
  },
  custom: {
    name: "Custom Productions",
    description:
      "Planning something different? From recording seasonal changes on a farm to following a building project over several months, we can plan a shoot around your idea.",
    image: "/work/4.webp",
    alt: "A combine harvester cutting a path through a field",
  },
};
