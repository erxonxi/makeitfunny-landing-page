import Link from "next/link";
import { PartyButton } from "@/components/fx/Party";
import { mailto } from "@/lib/content/links";
import type { Profile } from "@/lib/content/types";
import Heading from "./Heading";

export function PressKit({ pdf }: { pdf: string }) {
  return (
    <section
      id="presskit"
      className="sec wipe center"
      tabIndex={-1}
      aria-labelledby="presskit-h"
    >
      <Heading id="presskit-h">PRESS KIT</Heading>
      <p className="reveal">Para promotores serios. El botón no tanto.</p>
      <div className="reveal">
        <a className="danger" href={pdf} download="Make-It-Funny-Press-Kit.pdf">
          <span>NO PULSES ESTO</span>
        </a>
      </div>
      <p className="small reveal">
        PDF · bio ES/EN, música, fechas, fotos, rider y contacto ·{" "}
        <Link href="/presskit" className="alt-link">
          verlo online
        </Link>
      </p>
    </section>
  );
}

export function Booking({ email }: { email: string }) {
  const [user, domain] = email.split("@");
  return (
    <section
      id="booking"
      className="sec wipe center"
      tabIndex={-1}
      aria-labelledby="booking-h"
    >
      <Heading id="booking-h">BOOKING</Heading>
      <p className="reveal">
        ¿Fiesta, club, colectivo, cumpleaños con subwoofer?
      </p>
      <a className="mail reveal" href={mailto(email, "Booking Make It Funny")}>
        {domain ? (
          <>
            {user}@<wbr />
            {domain}
          </>
        ) : (
          email
        )}
      </a>
    </section>
  );
}

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="foot">
      <PartyButton label="MAKE IT FUNNY" />
      <p className="social">
        {profile.socials.map((social) => (
          <a
            key={social.href}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer me"
          >
            {social.label}
          </a>
        ))}
      </p>
      <p className="small">
        © {new Date().getFullYear()} Make It Funny · Barcelona
      </p>
    </footer>
  );
}
