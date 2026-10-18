import type { Metadata } from "next";
import Announcer from "@/components/fx/Announcer";
import Cursor from "@/components/fx/Cursor";
import { PartyFx } from "@/components/fx/Party";
import ScrollFx from "@/components/fx/ScrollFx";
import StudioHost from "@/components/fx/StudioHost";
import Bio, { Gallery } from "@/components/site/Bio";
import { Booking, Footer, PressKit } from "@/components/site/Contact";
import Dates from "@/components/site/Dates";
import Hero from "@/components/site/Hero";
import JsonLd from "@/components/site/JsonLd";
import Music from "@/components/site/Music";
import { getSiteData } from "@/lib/content/load";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Safety net: the Strapi webhook refreshes the page right away (app/api/revalidate).
export const revalidate = 300;

const MARQUEE = ["TEKNO ✕ ACIDCORE ✕ BARCELONA ✕ ", "HAZLO DIVERTIDO ✕ "];

export default async function Home() {
  const data = await getSiteData();
  const { profile } = data;

  return (
    <>
      <a className="skip" href="#musica">
        Saltar al contenido
      </a>
      <Cursor />
      <PartyFx />
      <div className="curtain" aria-hidden="true" />

      <Hero motto={profile.motto} />

      <main>
        <div className="marquee" aria-hidden="true">
          <div className="track">
            {[...MARQUEE, ...MARQUEE].map((text, i) => (
              <span key={i} className={i % 2 ? "o" : undefined}>
                {text}
              </span>
            ))}
          </div>
        </div>

        <Music tracks={data.tracks} sets={data.sets} preSaves={data.preSaves} />
        <Bio profile={profile} />
        <Gallery photos={profile.gallery} />
        <Dates upcoming={data.upcomingGigs} past={data.pastGigs} />
        <PressKit pdf={profile.presskitPdf} />
        <Booking email={profile.bookingEmail} />
      </main>

      <Footer profile={profile} />

      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute" }}
      >
        <filter id="warp">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".012 .06"
            numOctaves={2}
            seed={3}
          >
            <animate
              attributeName="seed"
              values="1;9;1"
              dur="0.6s"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={22} />
        </filter>
      </svg>
      <Announcer />
      <ScrollFx />
      <StudioHost />
      <JsonLd data={data} />
    </>
  );
}
