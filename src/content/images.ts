// Photos for the New2Calgary pages. Files live next to this file in src/content/images/.
//
// Every photo is free to use from Wikimedia Commons under CC0 or CC BY. CC BY requires a
// credit, which the /credits page shows from the `credit` fields below — keep them accurate.
// (The original Airo design used Getty stock photos licensed only for GoDaddy sites, so
// those are deliberately NOT used.)
//
// To swap a photo: put a new file in src/content/images/, change its import below, and
// update its credit. Only use photos you have the rights to (your own, CC0/CC BY, or the
// Unsplash/Pexels licences).

import type { StaticImageData } from "next/image";
import events from "./images/events.jpg";
import hero from "./images/hero.jpg";
import housing from "./images/housing.jpg";
import jobs from "./images/jobs.jpg";
import prPathway from "./images/prPathway.jpg";
import recreation from "./images/recreation.jpg";
import schools from "./images/schools.jpg";
import settlement from "./images/settlement.jpg";

export interface SitePhoto {
  file: StaticImageData;
  alt: string;
  credit: {
    title: string;
    author: string;
    license: string;
    licenseUrl: string;
    source: string;
  };
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const BY2 = "https://creativecommons.org/licenses/by/2.0/";
const BY3 = "https://creativecommons.org/licenses/by/3.0/";
const BY4 = "https://creativecommons.org/licenses/by/4.0/";

export const images = {
  hero: {
    file: hero,
    alt: "Calgary skyline from the northwest",
    credit: { title: "Calgary skyline from the northwest, Alberta, Canada", author: "Ethan Sahagun", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Calgary_skyline_from_the_northwest,_Alberta,_Canada.jpg") },
  },
  housing: {
    file: housing,
    alt: "Homes along a park pathway in Monterey Park, Calgary",
    credit: { title: "Calgary - Monterey Park", author: "Benefactor123", license: "CC BY 3.0", licenseUrl: BY3, source: commons("Calgary_-_Monterey_Park.jpg") },
  },
  schools: {
    file: schools,
    alt: "Teacher leading a class discussion",
    credit: { title: "Professor and students in a university classroom in Tennessee", author: "Harrison Keely", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Professor_and_students_in_a_university_classroom_in_Tennessee.jpg") },
  },
  jobs: {
    file: jobs,
    alt: "Person working on a laptop in an office",
    credit: { title: "Man at a laptop in an office", author: "Bench Accounting", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", source: commons("Man_at_a_laptop_in_an_office_(Unsplash).jpg") },
  },
  events: {
    file: events,
    alt: "Visitors and rides at the Calgary Stampede",
    credit: { title: "Calgary stampede 2016", author: "jasonwoodhead23", license: "CC BY 2.0", licenseUrl: BY2, source: commons("Calgary_stampede_2016_(27949050110).jpg") },
  },
  recreation: {
    file: recreation,
    alt: "Pathway along the Bow River in Calgary",
    credit: { title: "Bow River, Calgary", author: "Daniel from Glasgow, United Kingdom", license: "CC BY 2.0", licenseUrl: BY2, source: commons("Bow_River,_Calgary_(48725187796).jpg") },
  },
  settlement: {
    file: settlement,
    alt: "Entrance to a Service Canada centre",
    credit: { title: "Service Canada, Sinclair Centre", author: "GoToVan from Vancouver, Canada", license: "CC BY 2.0", licenseUrl: BY2, source: commons("Service_Canada,_Sinclair_Centre_(24702952825).jpg") },
  },
  prPathway: {
    file: prPathway,
    alt: "Canadian flag against a blue sky",
    credit: { title: "Canadian flag", author: "Christopher Policarpio", license: "CC BY 2.0", licenseUrl: BY2, source: commons("Canadian_flag_Flickr.jpg") },
  },
} satisfies Record<string, SitePhoto>;

export type ImageSlot = keyof typeof images;
