import { formatGigDate } from "@/lib/content/dates";
import type { Gig } from "@/lib/content/types";
import Heading from "./Heading";

function GigList({ gigs, past }: { gigs: Gig[]; past?: boolean }) {
  return (
    <ul className="dates">
      {gigs.map((gig) => (
        <li key={gig.id} className={past ? "past reveal" : "reveal"}>
          <time dateTime={gig.date}>{formatGigDate(gig.date)}</time>
          <strong>
            {gig.link ? (
              <a href={gig.link} target="_blank" rel="noopener noreferrer">
                {gig.title}&nbsp;↗
              </a>
            ) : (
              gig.title
            )}
          </strong>
          <span>{gig.location}</span>
          <em>{gig.note}</em>
        </li>
      ))}
    </ul>
  );
}

export default function Dates({
  upcoming,
  past,
}: {
  upcoming: Gig[];
  past: Gig[];
}) {
  return (
    <section
      id="fechas"
      className="sec wipe"
      tabIndex={-1}
      aria-labelledby="fechas-h"
    >
      <Heading id="fechas-h">FECHAS</Heading>

      {upcoming.length > 0 ? (
        <GigList gigs={upcoming} />
      ) : (
        <p className="next-big reveal">
          Próximas fechas — <span>pronto</span>.
        </p>
      )}

      <p className="next reveal">
        Booking abierto para fiestas, clubs y colectivos.{" "}
        <a href="#booking">¿Tu fiesta es la siguiente?</a>
      </p>

      {past.length > 0 && (
        <>
          <p className="label reveal" style={{ marginTop: "4rem" }}>
            Ya pasó
          </p>
          <GigList gigs={past} past />
        </>
      )}
    </section>
  );
}
