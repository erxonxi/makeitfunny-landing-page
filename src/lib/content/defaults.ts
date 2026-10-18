/**
 * Copy and photos used when a field is empty in the CMS (or the CMS is not
 * configured, e.g. local development). Texts accept **bold** and *italic*.
 */
import portraitPhoto from "@/assets/photos/portrait.jpg";
import smilePhoto from "@/assets/photos/smile.jpg";
import landscapePhoto from "@/assets/photos/landscape.jpg";
import coverPhoto from "@/assets/photos/cover.jpg";
import type { StaticImageData } from "next/image";
import type { StrapiSet, StrapiTrack } from "@/lib/cms/types";
import type { Img, Profile } from "./types";

const photo = (src: StaticImageData, alt: string): Img => ({
  src,
  alt,
  width: src.width,
  height: src.height,
});

export const PHOTOS = {
  portrait: photo(
    portraitPhoto,
    "Make It Funny pinchando en una cabina al aire libre, con auriculares y controladora",
  ),
  smile: photo(
    smilePhoto,
    "Make It Funny sonriendo con los brazos en alto tras la cabina",
  ),
  landscape: photo(
    landscapePhoto,
    "Make It Funny concentrado mezclando en la controladora",
  ),
  cover: photo(
    coverPhoto,
    "Make It Funny sonriendo bajo una carpa con los brazos en alto",
  ),
};

export const DEFAULT_PRESSKIT_PDF = "/presskit-make-it-funny.pdf";

/** Short facts printed on the press kit bio page. */
export const GENRE_FACT = { title: "Tekno", detail: "Acid · Hard techno" };
export const CITY_FACT = { title: "BCN", detail: "Barcelona" };

export const DEFAULT_PROFILE: Profile = {
  tagline: "DJ & producción · Tekno / Acid / Hard techno · Barcelona",
  motto: "Hagas lo que hagas, **hazlo divertido.**",
  bioLeadEs:
    "Make It Funny es un proyecto de DJ y producción de Barcelona que se toma el tekno y el acidcore **muy en serio**… y todo lo demás, no tanto.",
  bioEs:
    "Proyecto de hobby desde Barcelona que mezcla tekno, acid y hard techno. Tiene un tema publicado, *Smile*, un Home Set de Tekno & AcidCore y ya ha pinchado en sesiones y eventos privados en Barcelona. ¿La regla? Hagas lo que hagas, hazlo divertido.",
  bioLeadEn:
    "Make It Funny is a DJ and production project from Barcelona that takes tekno, acid and hard techno **very seriously**, and everything else not so much.",
  bioEn:
    "Hobby DJ and producer from Barcelona playing tekno, acid and hard techno. One release out (*Smile*), a Tekno & AcidCore home set, private sessions and events played around Barcelona, and one rule: whatever you do, make it funny.",
  presskitBioLeadEs:
    "Make It Funny es un proyecto de DJ y producción de Barcelona que se toma el tekno, el acid y el hard techno muy en serio… y todo lo demás, no tanto.",
  presskitBioEs:
    "Make It Funny pincha y produce por hobby y por pura diversión. Ha publicado el tema *Smile* y el set *Tekno & AcidCore | Home Set #1*, y ha pinchado en sesiones y eventos privados en Barcelona. La regla es una sola: hagas lo que hagas, hazlo divertido.",
  presskitBioLeadEn:
    "Make It Funny is a DJ and production project from Barcelona that takes tekno, acid and hard techno very seriously, and everything else not so much.",
  presskitBioEn:
    "Make It Funny plays and produces as a hobby and for the pure fun of it. Out now: the track *Smile* and the set *Tekno & AcidCore | Home Set #1*. Has played private sessions and events around Barcelona. One rule only: whatever you do, make it funny.",
  trackRecordEs:
    "**Experiencia internacional:** ninguna.\n**Experiencia en la oficina:** Haddock Sessions Vol. 5, el afterwork de la empresa. 4ª planta, entre pizza y ordenadores. El público no pudo escapar. Nadie se quejó (por escrito).\n\nAdemás: sesiones y eventos privados en Barcelona.",
  trackRecordEn:
    "**International experience:** none.\n**Office experience:** Haddock Sessions Vol. 5, the company afterwork. 4th floor, somewhere between pizza and laptops. The audience could not escape. Nobody complained (in writing).\n\nAlso: private sessions and events around Barcelona.",
  bookingEmail: "booking@makeitfunny.es",
  socials: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/make.it.funny_",
      handle: "@make.it.funny_",
    },
    {
      label: "SoundCloud",
      href: "https://soundcloud.com/makeitfunny",
      handle: "soundcloud.com/makeitfunny",
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/@makeitfunnyy",
      handle: "@makeitfunnyy",
    },
  ],
  portrait: PHOTOS.portrait,
  gallery: [PHOTOS.smile, PHOTOS.landscape],
  cover: PHOTOS.cover,
  presskitPdf: DEFAULT_PRESSKIT_PDF,
  rider: [
    {
      labelEs: "Opción A · Autónomo",
      labelEn: "Self-sufficient",
      bodyEs:
        "Portátil propio + **Pioneer DDJ-FLX6** (rekordbox / Serato). Puede pinchar en eventos sin equipo de club.\nNecesita: mesa estable, toma de corriente y entrada a mesa de mezclas / PA. Salida master **RCA** (sin XLR: traer adaptador RCA→XLR/jack si la PA lo requiere).",
      bodyEn:
        "Own laptop + Pioneer DDJ-FLX6. Needs a sturdy table, a power socket and a mixer/PA input. Master out: RCA (no XLR).",
    },
    {
      labelEs: "Opción B · Club",
      labelEn: "Club setup",
      bodyEs:
        "Equipo Pioneer DJ moderno, USB con rekordbox.\nReproductores: **CDJ-3000 · CDJ-2000NXS2 · CDJ-2000NXS · XDJ-1000MK2**\nMesas: **DJM-A9 · DJM-V10 · DJM-900NXS2**",
      bodyEn:
        "Modern Pioneer DJ gear, USB / rekordbox. Players and mixers as listed.",
    },
    {
      labelEs: "Monitor",
      labelEn: "Booth monitor",
      bodyEs: "1 monitor de cabina.",
      bodyEn: "1 booth monitor.",
    },
    {
      labelEs: "Duración",
      labelEn: "Set length",
      bodyEs:
        "De 1 a 4 horas. Adaptable al evento. Si nos dejas, hasta que se encienda la luz.",
      bodyEn:
        "1 to 4 hours, adapted to the event. If you let us, until the lights come on.",
    },
  ],
};

/** Only used when no CMS is configured, so local previews are never empty. */
const sample = {
  id: 0,
  createdAt: "2025-01-01T00:00:00.000Z",
  release_date: null,
  cover_text: null,
};

export const SAMPLE_TRACKS: StrapiTrack[] = [
  {
    ...sample,
    documentId: "sample-smile",
    title: "Smile",
    kind: "single",
    link_spotify:
      "https://open.spotify.com/intl-es/track/5qmO1lDfLqYolzBIUSdm1x",
    link_youtube: "https://music.youtube.com/watch?v=3ixczKdVvRc",
    link_soundcloud: null,
    link_apple_music:
      "https://music.apple.com/es/album/smile/1834129554?i=1834129556",
    image: null,
  },
];

export const SAMPLE_SETS: StrapiSet[] = [
  {
    ...sample,
    documentId: "sample-home-set-1",
    title: "Tekno & AcidCore | Home Set #1",
    link_soundcloud:
      "https://soundcloud.com/makeitfunny/tekno-acidcore-home-set-1-make-it-funny",
    link_youtube: "https://www.youtube.com/watch?v=fQebeypZvvc",
  },
];
