import type { Metadata } from "next";
import Link from "next/link";
import { Player } from "@/components/site/Music";
import { formatGigDate, formatLongDate } from "@/lib/content/dates";
import { mailto, prettyUrl, safeHref } from "@/lib/content/links";
import { getSiteData } from "@/lib/content/load";
import { plain } from "@/lib/content/rich";
import { shareMetadata, SITE_URL } from "@/lib/site";
import s from "./links.module.css";

export const revalidate = 300;

const DESCRIPTION =
  "Lo último de Make It Funny: música, fechas, redes, press kit y booking.";

export const metadata: Metadata = {
  title: "Links",
  description: DESCRIPTION,
  alternates: { canonical: "/links" },
  ...shareMetadata("/links", "Links", DESCRIPTION),
};

type Row = {
  key: string;
  kicker: string;
  title: string;
  href: string;
  hot?: boolean;
};

function RowLink({ row }: { row: Row }) {
  const internal = row.href.startsWith("/");
  const className = row.hot ? `${s.row} ${s.hot}` : s.row;
  const body = (
    <>
      <span>
        <small>{row.kicker}</small>
        <b>{row.title}</b>
      </span>
      <i aria-hidden="true">{internal ? "→" : "↗"}</i>
    </>
  );
  // Umami counts clicks on elements with data-umami-event.
  const track = {
    "data-umami-event": "links",
    "data-umami-event-target": row.key,
  };
  return internal ? (
    <Link className={className} href={row.href} {...track}>
      {body}
    </Link>
  ) : (
    <a
      className={className}
      href={row.href}
      {...(row.href.startsWith("mailto:")
        ? {}
        : { target: "_blank", rel: "noopener noreferrer" })}
      {...track}
    >
      {body}
    </a>
  );
}

export default async function LinksPage() {
  const { profile, tracks, sets, upcomingGigs, preSaves } = await getSiteData();
  const track = tracks[0];
  const set = sets[0];
  const gig = upcomingGigs[0];

  const top: Row[] = preSaves.map((p) => ({
    key: `presave-${p.id}`,
    kicker: p.releaseDate
      ? `Pre-save · sale el ${formatLongDate(p.releaseDate)}`
      : "Pre-save · muy pronto",
    title: p.title,
    href: p.url,
    hot: true,
  }));

  const rows: Row[] = [];
  if (track && !track.embed && track.links[0]) {
    rows.push({
      key: "track",
      kicker: "Último tema",
      title: track.fullTitle,
      href: track.links[0].href,
    });
  }
  if (gig) {
    rows.push({
      key: "gig",
      kicker: `Próxima fecha · ${formatGigDate(gig.date)}${gig.location ? ` · ${gig.location}` : ""}`,
      title: gig.title,
      href: safeHref(gig.link) ?? "/#fechas",
      hot: !top.length,
    });
  }
  if (set?.links[0]) {
    rows.push({
      key: "set",
      kicker: "Último set",
      title: set.fullTitle,
      href: set.links[0].href,
    });
  }
  for (const social of profile.socials) {
    rows.push({
      key: social.label.toLowerCase(),
      kicker: social.label,
      title: social.handle,
      href: social.href,
    });
  }
  rows.push(
    {
      key: "presskit",
      kicker: "Press kit",
      title: "Bio, fotos y rider",
      href: "/presskit",
    },
    {
      key: "booking",
      kicker: "Booking",
      title: profile.bookingEmail,
      href: mailto(profile.bookingEmail, "Booking Make It Funny"),
    },
    { key: "web", kicker: "Web", title: prettyUrl(SITE_URL), href: "/" },
  );

  return (
    <main className={s.wrap}>
      <header className={s.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={s.smiley}
          src="/smiley-flat.svg"
          alt=""
          width={112}
          height={112}
        />
        <h1>
          Make It <span>Funny</span>
        </h1>
        <p className={s.tagline}>{profile.tagline}</p>
        <p className={s.motto}>{plain(profile.motto)}</p>
      </header>

      {top.length > 0 && (
        <ul className={`${s.list} ${s.block}`}>
          {top.map((row) => (
            <li key={row.key}>
              <RowLink row={row} />
            </li>
          ))}
        </ul>
      )}

      {track?.embed && (
        <section className={s.block} aria-label="Último tema">
          <p className={s.kicker}>Último tema · {track.fullTitle}</p>
          <Player embed={track.embed} />
        </section>
      )}

      <ul className={s.list}>
        {rows.map((row) => (
          <li key={row.key}>
            <RowLink row={row} />
          </li>
        ))}
      </ul>

      <p className={s.foot}>
        © {new Date().getFullYear()} Make It Funny ·{" "}
        <Link href="/">makeitfunny.es</Link>
      </p>
    </main>
  );
}
