/** Shapes returned by the Strapi 5 REST API (flattened, no `attributes`). */

export type StrapiList<T> = { data: T[] };
export type StrapiSingle<T> = { data: T | null };

type Entry = {
  id: number;
  documentId: string;
  createdAt: string;
  publishedAt?: string | null;
};

export type StrapiMedia = {
  id: number;
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  name: string;
};

export type StrapiTrack = Entry & {
  title: string | null;
  kind: "single" | "ep" | "album" | "remix" | null;
  cover_text: string | null;
  release_date: string | null;
  link_spotify: string | null;
  link_youtube: string | null;
  link_soundcloud: string | null;
  link_apple_music: string | null;
  image: StrapiMedia | null;
};

export type StrapiSet = Entry & {
  title: string | null;
  cover_text: string | null;
  release_date: string | null;
  link_soundcloud: string | null;
  link_youtube: string | null;
};

export type StrapiEvent = Entry & {
  title: string | null;
  date: string | null;
  location: string | null;
  link: string | null;
  note: string | null;
};

export type StrapiPreSave = Entry & {
  title: string | null;
  url: string | null;
  release_date: string | null;
  image: StrapiMedia | null;
};

export type StrapiRiderItem = {
  id: number;
  label_es: string | null;
  label_en: string | null;
  body_es: string | null;
  body_en: string | null;
};

export type StrapiProfile = Entry & {
  tagline: string | null;
  motto: string | null;
  bio_lead_es: string | null;
  bio_es: string | null;
  bio_lead_en: string | null;
  bio_en: string | null;
  presskit_bio_lead_es: string | null;
  presskit_bio_es: string | null;
  presskit_bio_lead_en: string | null;
  presskit_bio_en: string | null;
  track_record_es: string | null;
  track_record_en: string | null;
  booking_email: string | null;
  instagram_url: string | null;
  soundcloud_url: string | null;
  youtube_url: string | null;
  spotify_url: string | null;
  portrait: StrapiMedia | null;
  gallery: StrapiMedia[] | null;
  cover: StrapiMedia | null;
  presskit_pdf: StrapiMedia | null;
  rider: StrapiRiderItem[] | null;
};
