import Hero from "@/components/ui/Hero";
import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import EventCard from "@/components/ui/EventCard";
import BioCard from "@/components/ui/BioCard";
import { sets } from "@/data/sets";
import { events } from "@/data/events";

export default function Home() {
  const lastSet = sets[sets.length - 1];

  return (
    <>
      <Hero />

      <Section id="music" title="Último Set">
        <MusicPlayer
          track={{
            title: lastSet.title,
            link: lastSet.links.soundcloud,
          }}
        />
      </Section>

      <Section id="events" title="Próximo Evento" altBg>
        <EventCard event={events[events.length - 1]} />
      </Section>

      <Section id="bio" title="Make It Funny">
        <BioCard content="Explorando mis límites con una filosofía clara: hagas lo que hagas, hazlo divertido." />
      </Section>
    </>
  );
}
