import { safeHref } from "./links";
import type { Embed, Link } from "./types";

function parse(url: string | null | undefined): URL | null {
  if (!url) return null;
  try {
    return new URL(url.trim());
  } catch {
    return null;
  }
}

/** Drops share-tracking params like Spotify's `si`. */
export function cleanUrl(url: string): string {
  const u = parse(url);
  if (!u) return url.trim();
  for (const key of [
    "si",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "feature",
  ]) {
    u.searchParams.delete(key);
  }
  return u.toString();
}

export function spotifyEmbed(
  url: string | null,
  title: string,
): Embed | undefined {
  const u = parse(url);
  if (!u || !u.hostname.endsWith("spotify.com")) return;
  const match = u.pathname.match(
    /\/(track|album|playlist|episode|artist)\/([A-Za-z0-9]+)/,
  );
  if (!match) return;
  return {
    provider: "spotify",
    src: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`,
    title: `${title} en Spotify`,
  };
}

const SOUNDCLOUD_HOSTS = [
  "soundcloud.com",
  "www.soundcloud.com",
  "m.soundcloud.com",
];

export function soundcloudEmbed(
  url: string | null,
  title: string,
): Embed | undefined {
  const u = parse(url);
  // Short links (on.soundcloud.com/…) can't be embedded: they stay as links.
  if (!u || !SOUNDCLOUD_HOSTS.includes(u.hostname)) return;
  const params = new URLSearchParams({
    url: `https://soundcloud.com${u.pathname}`,
    color: "#ff5a00",
    auto_play: "false",
    hide_related: "true",
    show_comments: "false",
    show_user: "true",
    show_reposts: "false",
    visual: "false",
  });
  return {
    provider: "soundcloud",
    src: `https://w.soundcloud.com/player/?${params}`,
    title: `${title} en SoundCloud`,
  };
}

export function youtubeId(url: string | null): string | undefined {
  const u = parse(url);
  if (!u) return;
  if (u.hostname === "youtu.be") return u.pathname.slice(1) || undefined;
  if (!u.hostname.endsWith("youtube.com")) return;
  return (
    u.searchParams.get("v") ??
    u.pathname.match(/\/(?:embed|live|shorts)\/([\w-]+)/)?.[1] ??
    undefined
  );
}

export function youtubeEmbed(
  url: string | null,
  title: string,
): Embed | undefined {
  const id = youtubeId(url);
  if (!id) return;
  return {
    provider: "youtube",
    src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
    title: `${title} en YouTube`,
  };
}

const LABELS: [RegExp, string][] = [
  [/(^|\.)music\.youtube\.com$/, "YouTube Music"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)spotify\.com$/, "Spotify"],
  [/(^|\.)soundcloud\.com$/, "SoundCloud"],
  [/(^|\.)music\.apple\.com$/, "Apple Music"],
  [/(^|\.)beatport\.com$/, "Beatport"],
  [/(^|\.)bandcamp\.com$/, "Bandcamp"],
];

export function platformLabel(url: string, fallback = "Escuchar"): string {
  const host = parse(url)?.hostname ?? "";
  return LABELS.find(([re]) => re.test(host))?.[1] ?? fallback;
}

/** Builds the list of outgoing links, skipping empty or duplicate URLs. */
export function platformLinks(urls: (string | null | undefined)[]): Link[] {
  const seen = new Set<string>();
  const links: Link[] = [];
  for (const raw of urls) {
    const href = safeHref(raw && cleanUrl(raw));
    if (!href || seen.has(href)) continue;
    seen.add(href);
    links.push({ label: platformLabel(href), href });
  }
  return links;
}
