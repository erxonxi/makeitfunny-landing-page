import Hero from "@/components/ui/Hero";
import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import EventCard from "@/components/ui/EventCard";
import BioCard from "@/components/ui/BioCard";
import PreSaveCard from "@/components/ui/PreSaveCard";
import Divider from "@/components/layout/Divider";
import { SetsService } from "@/services/sets.service";
import { EventsService } from "@/services/events.service";
import { TracksService } from "@/services/tracks.service";
import { PreSaveTracksService } from "@/services/pre-save-tracks.service";

export default async function Home() {
  const [sets, events, tracks, preSaves] = await Promise.all([
    SetsService.getSets(),
    EventsService.getEvents(),
    TracksService.getTracks(),
    PreSaveTracksService.getPreSaveTracks(),
  ]);

  const lastTrack = tracks[tracks.length - 1];
  const lastSet = sets[sets.length - 1];
  const nextEvent = events[events.length - 1];

  const visibleSections = [
    preSaves.length > 0 ? "presave" : null,
    lastTrack ? "track" : null,
    lastSet ? "set" : null,
    nextEvent ? "event" : null,
    "bio",
  ].filter(Boolean);

  return (
    <>
      <Hero />

      {preSaves.length > 0 && (
        <Section
          id="presave"
          title={
            preSaves.length > 1
              ? "🚀 ¡Próximos Lanzamientos!"
              : "🚀 ¡Próximo Lanzamiento!"
          }
          altBg={visibleSections.indexOf("presave") % 2 === 0}
        >
          {preSaves.slice(0, 2).map((preSave, index) => (
            <div key={`presave-${index}`}>
              <PreSaveCard preSave={preSave} />
              {index < Math.min(preSaves.length, 2) - 1 && <Divider />}
            </div>
          ))}
        </Section>
      )}

      {lastTrack && (
        <Section
          id="music"
          title="Última Canción"
          altBg={visibleSections.indexOf("track") % 2 === 0}
        >
          <MusicPlayer
            track={{
              title: lastTrack.title,
              image: lastTrack.image,
              platforms: {
                soundcloud: lastTrack.links.soundcloud,
                youtube: lastTrack.links.youtube,
                spotify: lastTrack.links.spotify,
                appleMusic: lastTrack.links.appleMusic,
              },
            }}
          />
        </Section>
      )}

      {lastSet && (
        <Section
          id="music"
          title="Último Set"
          altBg={visibleSections.indexOf("set") % 2 === 0}
        >
          <MusicPlayer
            track={{
              title: lastSet.title,
              platforms: {
                soundcloud: lastSet.links.soundcloud,
                youtube: lastSet.links.youtube,
              },
            }}
          />
        </Section>
      )}

      {nextEvent && (
        <Section
          id="events"
          title="Próximo Evento"
          altBg={visibleSections.indexOf("event") % 2 === 0}
        >
          <EventCard event={nextEvent} />
        </Section>
      )}

      <Section
        id="bio"
        title="Make It Funny"
        altBg={visibleSections.indexOf("bio") % 2 === 0}
      >
        <BioCard content="Explorando mis límites con una filosofía clara: hagas lo que hagas, hazlo divertido." />
      </Section>
    </>
  );
}
