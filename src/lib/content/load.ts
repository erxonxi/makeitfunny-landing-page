import { cache } from "react";
import {
  CmsError,
  cmsAssetUrl,
  cmsGet,
  isCmsConfigured,
} from "@/lib/cms/client";
import type {
  StrapiEvent,
  StrapiList,
  StrapiMedia,
  StrapiPreSave,
  StrapiProfile,
  StrapiSet,
  StrapiSingle,
  StrapiTrack,
} from "@/lib/cms/types";
import { DEFAULT_PROFILE, SAMPLE_SETS, SAMPLE_TRACKS } from "./defaults";
import { isIsoDate, todayInMadrid } from "./dates";
import {
  platformLinks,
  soundcloudEmbed,
  spotifyEmbed,
  youtubeEmbed,
} from "./embeds";
import { safeHref } from "./links";
import type {
  Gig,
  Img,
  PreSave,
  Profile,
  Release,
  SiteData,
  Social,
} from "./types";

const MAX_PAST_GIGS = 6;

const text = (value: string | null | undefined): string | undefined =>
  value?.trim() || undefined;

function image(
  media: StrapiMedia | null | undefined,
  fallbackAlt: string,
): Img | undefined {
  if (!media?.url || !media.mime?.startsWith("image/")) return;
  return {
    src: cmsAssetUrl(media.url),
    alt: text(media.alternativeText) ?? fallbackAlt,
    width: media.width ?? 1200,
    height: media.height ?? 1200,
  };
}

/** Newest first: release date when there is one, otherwise creation date. */
function byNewest(
  a: { release_date: string | null; createdAt: string },
  b: typeof a,
): number {
  const da = a.release_date ?? "";
  const db = b.release_date ?? "";
  if (da !== db) {
    if (!da) return 1;
    if (!db) return -1;
    return db.localeCompare(da);
  }
  return b.createdAt.localeCompare(a.createdAt);
}

const KIND_LABEL: Record<NonNullable<StrapiTrack["kind"]>, string> = {
  single: "single",
  ep: "EP",
  album: "álbum",
  remix: "remix",
};

function toTrack(track: StrapiTrack): Release | undefined {
  const title = text(track.title);
  if (!title) return;
  return {
    id: track.documentId,
    type: "track",
    fullTitle: title,
    title,
    subtitle: KIND_LABEL[track.kind ?? "single"] ?? "single",
    coverText: text(track.cover_text) ?? title.toUpperCase(),
    date: isIsoDate(track.release_date) ? track.release_date : undefined,
    image: image(track.image, `Portada de ${title}`),
    embed:
      spotifyEmbed(track.link_spotify, title) ??
      soundcloudEmbed(track.link_soundcloud, title) ??
      youtubeEmbed(track.link_youtube, title),
    links: platformLinks([
      track.link_spotify,
      track.link_youtube,
      track.link_soundcloud,
      track.link_apple_music,
    ]),
  };
}

/** "Tekno & AcidCore | Home Set #1" → title, subtitle and "SET #1". */
function toSet(set: StrapiSet): Release | undefined {
  const fullTitle = text(set.title);
  if (!fullTitle) return;
  const [main, ...rest] = fullTitle.split(/\s+[|·—–]\s+/);
  const subtitle = rest.join(" · ") || "DJ set";
  const number = fullTitle.match(/#\s*(\d+)/)?.[1];
  return {
    id: set.documentId,
    type: "set",
    fullTitle,
    title: main,
    subtitle,
    coverText: text(set.cover_text) ?? (number ? `SET #${number}` : "SET"),
    date: isIsoDate(set.release_date) ? set.release_date : undefined,
    embed:
      soundcloudEmbed(set.link_soundcloud, fullTitle) ??
      youtubeEmbed(set.link_youtube, fullTitle),
    links: platformLinks([set.link_soundcloud, set.link_youtube]),
  };
}

function toGig(event: StrapiEvent): Gig | undefined {
  const title = text(event.title);
  if (!title || !isIsoDate(event.date)) return;
  return {
    id: event.documentId,
    title,
    date: event.date.slice(0, 10),
    location: text(event.location),
    link: safeHref(event.link),
    note: text(event.note),
  };
}

function toPreSave(item: StrapiPreSave, today: string): PreSave | undefined {
  const title = text(item.title);
  const url = safeHref(item.url);
  if (!title || !url) return;
  if (isIsoDate(item.release_date) && item.release_date.slice(0, 10) < today)
    return;
  return {
    id: item.documentId,
    title,
    url,
    releaseDate: isIsoDate(item.release_date)
      ? item.release_date.slice(0, 10)
      : "",
    image: image(item.image, `Portada de ${title}`),
  };
}

function socialFrom(
  label: string,
  url: string | undefined,
  handle: (u: URL) => string,
): Social | undefined {
  const href = safeHref(url);
  if (!href) return;
  try {
    return { label, href, handle: handle(new URL(href)) };
  } catch {
    return { label, href, handle: href };
  }
}

const hostAndPath = (u: URL) =>
  `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`;
const atHandle = (u: URL) =>
  `@${u.pathname.split("/").filter(Boolean).pop()?.replace(/^@/, "") ?? ""}`;

function toProfile(cms: StrapiProfile | null): Profile {
  const d = DEFAULT_PROFILE;
  if (!cms) return d;

  const defaultSocial = (label: string) =>
    d.socials.find((s) => s.label === label);
  const socials = [
    socialFrom("Instagram", text(cms.instagram_url), atHandle) ??
      defaultSocial("Instagram"),
    socialFrom("SoundCloud", text(cms.soundcloud_url), hostAndPath) ??
      defaultSocial("SoundCloud"),
    socialFrom("YouTube", text(cms.youtube_url), atHandle) ??
      defaultSocial("YouTube"),
    socialFrom("Spotify", text(cms.spotify_url), () => "Spotify"),
  ].filter((s): s is Social => Boolean(s));

  const gallery = (cms.gallery ?? [])
    .map((m, i) => image(m, `Make It Funny, foto ${i + 1}`))
    .filter((img): img is Img => Boolean(img));

  const rider = (cms.rider ?? [])
    .filter((item) => text(item.label_es) && text(item.body_es))
    .map((item) => ({
      labelEs: item.label_es!.trim(),
      labelEn: text(item.label_en),
      bodyEs: item.body_es!.trim(),
      bodyEn: text(item.body_en),
    }));

  const pdf = cms.presskit_pdf?.url
    ? cmsAssetUrl(cms.presskit_pdf.url)
    : undefined;

  return {
    tagline: text(cms.tagline) ?? d.tagline,
    motto: text(cms.motto) ?? d.motto,
    bioLeadEs: text(cms.bio_lead_es) ?? d.bioLeadEs,
    bioEs: text(cms.bio_es) ?? d.bioEs,
    bioLeadEn: text(cms.bio_lead_en) ?? d.bioLeadEn,
    bioEn: text(cms.bio_en) ?? d.bioEn,
    // The press kit's bio falls back to the web bio written in the CMS, so
    // editing just one bio keeps both up to date.
    presskitBioLeadEs:
      text(cms.presskit_bio_lead_es) ??
      text(cms.bio_lead_es) ??
      d.presskitBioLeadEs,
    presskitBioEs:
      text(cms.presskit_bio_es) ?? text(cms.bio_es) ?? d.presskitBioEs,
    presskitBioLeadEn:
      text(cms.presskit_bio_lead_en) ??
      text(cms.bio_lead_en) ??
      d.presskitBioLeadEn,
    presskitBioEn:
      text(cms.presskit_bio_en) ?? text(cms.bio_en) ?? d.presskitBioEn,
    trackRecordEs: text(cms.track_record_es) ?? d.trackRecordEs,
    trackRecordEn: text(cms.track_record_en) ?? d.trackRecordEn,
    bookingEmail: text(cms.booking_email) ?? d.bookingEmail,
    socials,
    portrait: image(cms.portrait, d.portrait.alt) ?? d.portrait,
    gallery: gallery.length ? gallery : d.gallery,
    cover: image(cms.cover, d.cover.alt) ?? d.cover,
    presskitPdf: pdf ?? d.presskitPdf,
    rider: rider.length ? rider : d.rider,
  };
}

type FetchOptions = { fresh?: boolean };

async function fetchProfile(
  options: FetchOptions,
): Promise<StrapiProfile | null> {
  try {
    const res = await cmsGet<StrapiSingle<StrapiProfile>>(
      "profile",
      { populate: "*" },
      options,
    );
    return res.data;
  } catch (error) {
    // 404: the single type is still empty, or the CMS has not been updated yet.
    // 403: the API token has no access to it yet. Either way the defaults apply.
    if (
      error instanceof CmsError &&
      (error.status === 404 || error.status === 403)
    ) {
      if (error.status === 403)
        console.warn(
          "[cms] Sin permiso para leer el Perfil; uso los textos por defecto.",
        );
      return null;
    }
    throw error;
  }
}

const list = { "pagination[pageSize]": "100" };

/**
 * Everything the site shows, read from Strapi and completed with defaults.
 * Throws if the CMS fails. `fresh` skips Next's data cache.
 */
export async function fetchSiteData(
  options: FetchOptions = {},
): Promise<SiteData> {
  const today = todayInMadrid();

  if (!isCmsConfigured()) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[cms] NEXT_PUBLIC_CMS_API_URL no está configurada: se muestra contenido de ejemplo.",
      );
    }
    return {
      profile: DEFAULT_PROFILE,
      tracks: SAMPLE_TRACKS.map(toTrack).filter((r): r is Release =>
        Boolean(r),
      ),
      sets: SAMPLE_SETS.map(toSet).filter((r): r is Release => Boolean(r)),
      upcomingGigs: [],
      pastGigs: [],
      preSaves: [],
    };
  }

  const [profile, tracks, sets, events, preSaves] = await Promise.all([
    fetchProfile(options),
    cmsGet<StrapiList<StrapiTrack>>(
      "tracks",
      { populate: "image", ...list },
      options,
    ),
    cmsGet<StrapiList<StrapiSet>>("sets", list, options),
    // Newest first, so the upcoming ones are never cut by the page size.
    cmsGet<StrapiList<StrapiEvent>>(
      "events",
      { sort: "date:desc", ...list },
      options,
    ),
    cmsGet<StrapiList<StrapiPreSave>>(
      "pre-save-tracks",
      { populate: "image", ...list },
      options,
    ),
  ]);

  const gigs = events.data.map(toGig).filter((g): g is Gig => Boolean(g));

  return {
    profile: toProfile(profile),
    tracks: [...tracks.data]
      .sort(byNewest)
      .map(toTrack)
      .filter((r): r is Release => Boolean(r)),
    sets: [...sets.data]
      .sort(byNewest)
      .map(toSet)
      .filter((r): r is Release => Boolean(r)),
    upcomingGigs: gigs
      .filter((g) => g.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date)),
    pastGigs: gigs
      .filter((g) => g.date < today)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, MAX_PAST_GIGS),
    preSaves: preSaves.data
      .map((p) => toPreSave(p, today))
      .filter((p): p is PreSave => Boolean(p))
      .sort((a, b) =>
        (a.releaseDate || "9999").localeCompare(b.releaseDate || "9999"),
      ),
  };
}

/*
 * The last data read without errors by this server. After the webhook expires
 * the cache, the next visit renders the pages again and waits for it: if the
 * CMS fails just then, they are rendered with this instead of a 500. On
 * globalThis because the webhook route and the pages may each get their own
 * copy of this module.
 */
const memory = globalThis as typeof globalThis & { __mifSiteData?: SiteData };

export function rememberSiteData(data: SiteData): void {
  memory.__mifSiteData = data;
}

/**
 * What the pages use. Errors are thrown when there is nothing to fall back on:
 * during a background refresh Next.js then keeps serving the last good page,
 * and during the build it fails instead of publishing an empty site.
 */
export const getSiteData = cache(async (): Promise<SiteData> => {
  try {
    const data = await fetchSiteData();
    rememberSiteData(data);
    return data;
  } catch (error) {
    const last = memory.__mifSiteData;
    if (!last) throw error;
    console.error(
      "[cms] El CMS ha fallado; uso los últimos datos buenos.",
      error,
    );
    return last;
  }
});
