import type { Metadata } from "next";
import Link from "next/link";
import Photo from "@/components/site/Photo";
import { CITY_FACT, GENRE_FACT } from "@/lib/content/defaults";
import { formatGigDate } from "@/lib/content/dates";
import { mailto, prettyUrl, safeHref } from "@/lib/content/links";
import { getSiteData } from "@/lib/content/load";
import { inline, lines, paragraphs, plain } from "@/lib/content/rich";
import type { Img, Release, Social } from "@/lib/content/types";
import { shareMetadata, SITE_URL } from "@/lib/site";
import PrintButton from "./PrintButton";
import s from "./presskit.module.css";

export const revalidate = 300;

const DESCRIPTION =
  "EPK de Make It Funny: bio ES/EN, música, fechas, fotos, rider técnico y contacto de booking.";

export const metadata: Metadata = {
  title: "Press kit",
  description: DESCRIPTION,
  alternates: { canonical: "/presskit" },
  ...shareMetadata("/presskit", "Press kit", DESCRIPTION),
};

const SITE_HOST = prettyUrl(SITE_URL);

function Header({ section }: { section: string }) {
  return (
    <div className={s.hd}>
      <span>Make It Funny</span>
      <span>{section}</span>
    </div>
  );
}

function Footer({ right }: { right: string }) {
  return (
    <div className={s.ft}>
      <span>{SITE_HOST}</span>
      <span>{right}</span>
    </div>
  );
}

function Title({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <h2 className={className}>
      {children}
      <b>.</b>
    </h2>
  );
}

const SHORT_LABELS: Record<string, string> = { "YouTube Music": "YT Music" };

/** Two dates fit on the sheet next to the track record. */
const PRESSKIT_GIGS = 2;

/** Spotify, YouTube Music and Apple Music fit under each release. */
const PRESSKIT_LINKS = 3;

function ReleaseRow({ release }: { release: Release }) {
  return (
    <div className={s.rel}>
      <div className={s.cov} aria-hidden="true">
        {release.image ? (
          <Photo img={release.image} sizes="160px" loading="eager" />
        ) : release.type === "track" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={s.smiley}
            src="/smiley.svg"
            alt=""
            width={110}
            height={110}
          />
        ) : (
          release.coverText
        )}
      </div>
      <div>
        <small>{release.type === "track" ? release.subtitle : "DJ set"}</small>
        <h3>{release.fullTitle}</h3>
        {release.links.slice(0, PRESSKIT_LINKS).map((link) => (
          <a key={link.href} className={s.lk} href={link.href}>
            <b>{SHORT_LABELS[link.label] ?? link.label}</b>
            {prettyUrl(link.href)}
          </a>
        ))}
      </div>
    </div>
  );
}

/** Instagram, web, then the next social, as in the original EPK. */
function contactLinks(socials: Social[]): Social[] {
  const instagram = socials.find((x) => x.label === "Instagram");
  const web: Social = { label: "Web", href: SITE_URL, handle: SITE_HOST };
  const rest = socials.filter((x) => x !== instagram);
  return [instagram, web, ...rest]
    .filter((x): x is Social => Boolean(x))
    .slice(0, 3);
}

function uniquePhotos(photos: Img[]): Img[] {
  const seen = new Set<string>();
  return photos.filter((p) => {
    const key = typeof p.src === "string" ? p.src : p.src.src;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default async function PressKitPage() {
  const { profile, tracks, sets, upcomingGigs } = await getSiteData();
  const year = new Date().getFullYear();
  const email = profile.bookingEmail;
  const releases = [tracks[0], sets[0]].filter((r): r is Release => Boolean(r));
  const photos = uniquePhotos([...profile.gallery, profile.portrait]).slice(
    0,
    3,
  );
  const photoLayout =
    photos.length === 3 ? "" : photos.length === 2 ? s.two : s.one;
  const facts = [
    GENRE_FACT,
    tracks[0] && { title: tracks[0].title, detail: tracks[0].subtitle },
    sets[0] && { title: sets[0].subtitle, detail: sets[0].title },
    CITY_FACT,
  ].filter((f): f is { title: string; detail: string } => Boolean(f));
  // The bio sheet takes a landscape photo other than the big one on the photos sheet.
  const landscapes = photos.filter((p) => p.width > p.height);
  const bioPhoto = landscapes[1] ?? landscapes[0] ?? photos[0];

  return (
    <div className={s.doc}>
      <nav className={s.toolbar} aria-label="Press kit">
        <Link href="/">← Volver</Link>
        <div className={s.actions}>
          <PrintButton className={`${s.button} ${s.ghost} ${s.hideSm}`} />
          <a
            className={s.button}
            href={profile.presskitPdf}
            download="Make-It-Funny-Press-Kit.pdf"
          >
            Descargar PDF
          </a>
        </div>
      </nav>

      {/* 1 · cover */}
      <section className={`${s.page} ${s.cover}`} aria-label="Portada">
        <Photo
          img={profile.cover}
          sizes="(max-width: 860px) 100vw, 800px"
          priority
          className={s.coverImg}
        />
        <div className={s.kicker}>
          <span>Press kit · EPK</span>
          <span>{year}</span>
        </div>
        <div className={s.coverIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={s.logo}
            src="/smiley.svg"
            alt=""
            width={113}
            height={113}
          />
          <h1>
            Make It
            <br />
            <span>Funny</span>
          </h1>
          <p className={s.tag}>{profile.tagline}</p>
          <p className={`${s.tag} ${s.motto}`}>{plain(profile.motto)}</p>
        </div>
      </section>

      {/* 2 · bio */}
      <section className={s.page} aria-labelledby="pk-bio">
        <Header section="01 — Bio" />
        <h2 id="pk-bio">
          Bio<b>.</b>
        </h2>
        <div className={s.cols}>
          <div lang="es">
            <p className={s.lang}>Español</p>
            <p className={s.lead}>{inline(profile.presskitBioLeadEs)}</p>
            {paragraphs(profile.presskitBioEs).map((p, i) => (
              <p key={i}>{inline(p)}</p>
            ))}
          </div>
          <div lang="en">
            <p className={s.lang}>English</p>
            <p className={s.lead}>{inline(profile.presskitBioLeadEn)}</p>
            {paragraphs(profile.presskitBioEn).map((p, i) => (
              <p key={i}>{inline(p)}</p>
            ))}
          </div>
        </div>
        <Photo
          img={bioPhoto}
          sizes="(max-width: 860px) 100vw, 700px"
          loading="eager"
          className={s.bioImg}
        />
        <div className={s.facts}>
          {facts.map((f) => (
            <div key={f.title}>
              <b>{f.title}</b>
              <span>{f.detail}</span>
            </div>
          ))}
        </div>
        <Footer right={email} />
      </section>

      {/* 3 · music + dates */}
      <section className={s.page} aria-labelledby="pk-music">
        <Header section="02 — Música & fechas" />
        <h2 id="pk-music">
          Música<b>.</b>
        </h2>
        {releases.length ? (
          releases.map((r) => <ReleaseRow key={r.id} release={r} />)
        ) : (
          <p className={s.soon}>
            Música nueva — <span className={s.or}>pronto</span>.
          </p>
        )}

        <Title className={s.subhead}>Fechas</Title>
        {upcomingGigs.length ? (
          upcomingGigs.slice(0, PRESSKIT_GIGS).map((gig) => {
            const href = safeHref(gig.link);
            return (
              <div key={gig.id} className={s.gig}>
                <time dateTime={gig.date}>{formatGigDate(gig.date)}</time>
                <strong>
                  {href ? <a href={href}>{gig.title}</a> : gig.title}
                </strong>
                <span>{gig.location}</span>
              </div>
            );
          })
        ) : (
          <p className={s.soon}>
            Próximas fechas — <span className={s.or}>pronto</span>.
          </p>
        )}
        <p className={s.note}>
          {upcomingGigs.length > PRESSKIT_GIGS &&
            `Más fechas en ${SITE_HOST} · `}
          Booking abierto: {email}
        </p>

        <div className={s.tray}>
          <p className={s.lang}>Trayectoria</p>
          <div className={s.cols}>
            <div lang="es">
              {paragraphs(profile.trackRecordEs).map((p, i) => (
                <p key={i}>{lines(p)}</p>
              ))}
            </div>
            <div lang="en">
              {paragraphs(profile.trackRecordEn).map((p, i) => (
                <p key={i}>{lines(p)}</p>
              ))}
            </div>
          </div>
        </div>
        <Footer right={email} />
      </section>

      {/* 4 · photos */}
      <section className={s.page} aria-labelledby="pk-photos">
        <Header section="03 — Fotos" />
        <h2 id="pk-photos">
          Fotos<b>.</b>
        </h2>
        <div className={`${s.phGrid} ${photoLayout}`}>
          {photos.map((img, i) => (
            <Photo
              key={i}
              img={img}
              loading="eager"
              sizes={
                photos.length === 3 && i > 0
                  ? "(max-width: 860px) 50vw, 400px"
                  : "(max-width: 860px) 100vw, 800px"
              }
              className={
                i === 0 ? s.wide : img.height > img.width ? s.tall : undefined
              }
            />
          ))}
        </div>
        <p className={s.note}>
          Fotos en alta resolución (B/N) disponibles bajo petición en {email}.
        </p>
        <Footer right={email} />
      </section>

      {/* 5 · rider + contact */}
      <section className={`${s.page} ${s.end}`} aria-labelledby="pk-rider">
        <Header section="04 — Rider & contacto" />
        <h2 id="pk-rider">
          Rider<b>.</b>
        </h2>
        <table className={s.rider}>
          <tbody>
            {profile.rider.map((item) => (
              <tr key={item.labelEs}>
                <th scope="row">
                  {item.labelEs}
                  {item.labelEn && (
                    <>
                      <br />
                      <span className={s.en2} lang="en">
                        {item.labelEn}
                      </span>
                    </>
                  )}
                </th>
                <td>
                  {lines(item.bodyEs)}
                  {item.bodyEn && (
                    <>
                      <br />
                      <span className={s.en2} lang="en">
                        {lines(item.bodyEn)}
                      </span>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={s.contact}>
          <p className={s.lang}>Booking & contacto</p>
          <a className={s.mail} href={mailto(email, "Booking Make It Funny")}>
            {email}
          </a>
          <div className={s.cl}>
            {contactLinks(profile.socials).map((x) => (
              <a key={x.label} href={x.href}>
                <span>{x.label}</span>
                {x.handle}
              </a>
            ))}
          </div>
        </div>
        <div className={s.signRow}>
          <p className={s.sign}>{inline(profile.motto)}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={s.signLogo}
            src="/smiley.svg"
            alt=""
            width={90}
            height={90}
          />
        </div>
        <Footer right={`© ${year} Make It Funny`} />
      </section>
    </div>
  );
}
