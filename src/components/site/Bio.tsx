import { inline, lines, paragraphs } from "@/lib/content/rich";
import type { Profile } from "@/lib/content/types";
import Heading from "./Heading";
import Photo from "./Photo";

export default function Bio({ profile }: { profile: Profile }) {
  const english = paragraphs(profile.bioEn);
  return (
    <section
      id="bio"
      className="sec wipe"
      tabIndex={-1}
      aria-labelledby="bio-h"
    >
      <Heading id="bio-h">BIO</Heading>
      <div className="bio">
        <figure className="photo reveal">
          <Photo
            img={profile.portrait}
            sizes="(max-width: 760px) 92vw, 380px"
          />
        </figure>
        <div>
          <p lang="es" className="lead reveal">
            {inline(profile.bioLeadEs)}
          </p>
          {paragraphs(profile.bioEs).map((p, i) => (
            <p key={i} lang="es" className="reveal">
              {lines(p)}
            </p>
          ))}
          {english.map((p, i) => (
            <p key={i} lang="en" className="en reveal">
              {i === 0 && "EN — "}
              {lines(p)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

const LAYOUT: Record<number, string> = { 1: " one", 3: " three" };

export function Gallery({ photos }: { photos: Profile["gallery"] }) {
  if (!photos.length) return null;
  return (
    <section id="fotos" className="sec wipe gallery-sec" aria-label="Fotos">
      <div className={`gallery${LAYOUT[photos.length] ?? ""}`}>
        {photos.map((img, i) => (
          <figure key={i} className="g reveal">
            <Photo
              img={img}
              sizes={
                photos.length === 3
                  ? "(max-width: 760px) 92vw, 38vw"
                  : photos.length === 1 || i % 3 === 2
                    ? "92vw"
                    : `(max-width: 760px) 92vw, ${i % 3 === 0 ? "60vw" : "40vw"}`
              }
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
