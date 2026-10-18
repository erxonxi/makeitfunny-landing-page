import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { SiteData } from "@/lib/content/types";
import { safeHref } from "@/lib/content/links";
import { plain } from "@/lib/content/rich";

/** schema.org data so search engines know this is a music act. */
export default function JsonLd({ data }: { data: SiteData }) {
  const { profile } = data;
  const json = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: SITE_NAME,
    url: SITE_URL,
    slogan: plain(profile.motto),
    description: plain(profile.bioLeadEs),
    genre: ["Tekno", "Acid", "Hard techno", "AcidCore"],
    foundingLocation: { "@type": "Place", name: "Barcelona" },
    email: `mailto:${profile.bookingEmail}`,
    image: `${SITE_URL}/opengraph-image.jpg`,
    sameAs: profile.socials.map((s) => s.href),
    track: data.tracks.map((t) => ({
      "@type": "MusicRecording",
      name: t.title,
      url: t.links[0]?.href,
      ...(t.date ? { datePublished: t.date } : {}),
    })),
    // Google ignores (and flags) events without a place.
    event: data.upcomingGigs
      .filter((g) => g.location)
      .map((g) => {
        const url = safeHref(g.link);
        return {
          "@type": "MusicEvent",
          name: g.title,
          startDate: g.date,
          location: { "@type": "Place", name: g.location, address: g.location },
          ...(url ? { url } : {}),
          performer: { "@type": "MusicGroup", name: SITE_NAME },
        };
      }),
  };
  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps CMS text from closing the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}
