import { formatLongDate } from "@/lib/content/dates";
import type { Embed, Link, PreSave, Release } from "@/lib/content/types";
import Heading from "./Heading";

const EMBED_HEIGHT: Record<Embed["provider"], number | undefined> = {
  spotify: 152,
  soundcloud: 166,
  youtube: undefined,
};

export function Player({ embed }: { embed: Embed }) {
  return (
    <iframe
      title={embed.title}
      src={embed.src}
      height={EMBED_HEIGHT[embed.provider]}
      loading="lazy"
      data-provider={embed.provider}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen={embed.provider === "youtube"}
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

export function OutLinks({ links }: { links: Link[] }) {
  if (!links.length) return null;
  return (
    <p className="links">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {link.label}&nbsp;↗
        </a>
      ))}
    </p>
  );
}

function ReleaseCard({ release }: { release: Release }) {
  return (
    <article className="card reveal">
      <div className="card-vis" aria-hidden="true">
        <span>{release.coverText}</span>
      </div>
      <div className="card-body">
        <h3>
          {release.title} <small>/ {release.subtitle}</small>
        </h3>
        {release.embed && <Player embed={release.embed} />}
        <OutLinks links={release.links} />
      </div>
    </article>
  );
}

function PreSaveCard({ item }: { item: PreSave }) {
  return (
    <article className="card reveal">
      <div className="card-vis" aria-hidden="true">
        <b className="tag">Próximamente</b>
        <span>{item.title.toUpperCase()}</span>
      </div>
      <div className="card-body">
        <h3>
          {item.title} <small>/ nuevo tema</small>
        </h3>
        {item.releaseDate && (
          <p className="when">
            Sale el <b>{formatLongDate(item.releaseDate)}</b>
          </p>
        )}
        <a
          className="pill"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pre-save&nbsp;↗
        </a>
      </div>
    </article>
  );
}

type Props = { tracks: Release[]; sets: Release[]; preSaves: PreSave[] };

export default function Music({ tracks, sets, preSaves }: Props) {
  const featured = [tracks[0], sets[0]].filter((r): r is Release => Boolean(r));
  const archive = [...tracks.slice(1), ...sets.slice(1)];
  const nothing = !featured.length && !preSaves.length;

  return (
    <section
      id="musica"
      className="sec wipe"
      tabIndex={-1}
      aria-labelledby="musica-h"
    >
      <Heading id="musica-h">MÚSICA</Heading>

      {nothing ? (
        <p className="next-big reveal">
          Música nueva — <span>pronto</span>.
        </p>
      ) : (
        <div
          className={
            preSaves.length + featured.length === 3 ? "cards three" : "cards"
          }
        >
          {preSaves.map((item) => (
            <PreSaveCard key={item.id} item={item} />
          ))}
          {featured.map((release) => (
            <ReleaseCard key={release.id} release={release} />
          ))}
        </div>
      )}

      {archive.length > 0 && (
        <div className="more">
          <p className="label reveal">Archivo</p>
          <ul>
            {archive.map((release) => (
              <li key={release.id} className="reveal">
                <span className="k">
                  {release.type === "set" ? "Set" : release.subtitle}
                </span>
                <strong>
                  {release.title}
                  {release.type === "set" && <small>{release.subtitle}</small>}
                </strong>
                <OutLinks links={release.links} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
