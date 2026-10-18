import type { Metadata } from "next";

export const SITE_URL = "https://makeitfunny.es";
export const SITE_NAME = "Make It Funny";
export const SITE_TITLE = "Make It Funny — Tekno / AcidCore · Barcelona";
export const SITE_DESCRIPTION =
  "Make It Funny: DJ y producción de tekno, acid y hard techno en Barcelona. Hagas lo que hagas, hazlo divertido.";

/** Same text as app/opengraph-image.alt.txt. */
const SHARE_IMAGE_ALT =
  "Make It Funny: logo del smiley naranja, el nombre en letras grandes y foto en blanco y negro pinchando en Barcelona";

/**
 * Share previews for a page other than the home. A page's openGraph replaces
 * the layout's (and the app/opengraph-image it brings) instead of merging
 * with it, so it is written in full here.
 */
export function shareMetadata(
  path: string,
  title: string,
  description: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  const fullTitle = `${title} — ${SITE_NAME}`;
  return {
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [
        {
          url: "/opengraph-image.jpg",
          type: "image/jpeg",
          width: 1200,
          height: 630,
          alt: SHARE_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: "/twitter-image.jpg", alt: SHARE_IMAGE_ALT }],
    },
  };
}

/** Colors shared with the WebGL shader and inline SVGs. */
export const COLORS = {
  bg: "#0b0b0b",
  fg: "#efebe3",
  orange: "#ff5a00",
  dim: "#85817a",
} as const;
