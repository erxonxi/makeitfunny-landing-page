import HeroCanvas from "@/components/fx/HeroCanvas";
import Nav303, { type NavItem } from "@/components/fx/Nav303";
import PlayButton from "@/components/fx/PlayButton";
import { inline } from "@/lib/content/rich";

const NAV: NavItem[] = [
  { href: "#musica", label: "Música", note: "C3" },
  { href: "#bio", label: "Bio", note: "D#3" },
  { href: "#fechas", label: "Fechas", note: "F3" },
  { href: "#presskit", label: "Press kit", note: "G3" },
  { href: "#booking", label: "Booking", note: "A#3" },
];

export default function Hero({ motto }: { motto: string }) {
  return (
    <header className="hero" id="top">
      <HeroCanvas />
      <div className="hero-in">
        <h1 className="title" aria-label="Make It Funny">
          {/* .split moves with scroll (GSAP), .rise is the CSS intro: kept apart so they don't clash */}
          <span className="split" aria-hidden="true">
            <span className="rise">MAKE IT</span>
          </span>
          <span className="split outline" aria-hidden="true">
            <span className="rise">FUNNY</span>
          </span>
        </h1>
        <p className="motto">{inline(motto)}</p>
        <PlayButton />
      </div>
      <Nav303 items={NAV} />
      <p className="scroll-hint" aria-hidden="true">
        scroll ↓
      </p>
    </header>
  );
}
