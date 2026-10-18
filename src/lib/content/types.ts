import type { StaticImageData } from "next/image";

export type Img = {
  src: string | StaticImageData;
  alt: string;
  width: number;
  height: number;
};

export type Link = { label: string; href: string };

export type Embed = {
  provider: "spotify" | "soundcloud" | "youtube";
  src: string;
  title: string;
};

export type Release = {
  id: string;
  type: "track" | "set";
  /** Title as written in the CMS, e.g. "Tekno & AcidCore | Home Set #1". */
  fullTitle: string;
  /** Main part of the title, e.g. "Tekno & AcidCore". */
  title: string;
  /** Small label next to the title, e.g. "single" or "Home Set #1". */
  subtitle: string;
  /** Big outlined text of the card, e.g. "SMILE" or "SET #1". */
  coverText: string;
  date?: string;
  image?: Img;
  embed?: Embed;
  links: Link[];
};

export type Gig = {
  id: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  location?: string;
  link?: string;
  note?: string;
};

export type PreSave = {
  id: string;
  title: string;
  url: string;
  releaseDate: string;
  image?: Img;
};

export type RiderItem = {
  labelEs: string;
  labelEn?: string;
  bodyEs: string;
  bodyEn?: string;
};

export type Social = { label: string; href: string; handle: string };

export type Profile = {
  tagline: string;
  motto: string;
  bioLeadEs: string;
  bioEs: string;
  bioLeadEn: string;
  bioEn: string;
  /** The press kit's own bio, more formal than the web's. */
  presskitBioLeadEs: string;
  presskitBioEs: string;
  presskitBioLeadEn: string;
  presskitBioEn: string;
  trackRecordEs: string;
  trackRecordEn: string;
  bookingEmail: string;
  socials: Social[];
  portrait: Img;
  gallery: Img[];
  cover: Img;
  presskitPdf: string;
  rider: RiderItem[];
};

export type SiteData = {
  profile: Profile;
  tracks: Release[];
  sets: Release[];
  upcomingGigs: Gig[];
  pastGigs: Gig[];
  preSaves: PreSave[];
};
