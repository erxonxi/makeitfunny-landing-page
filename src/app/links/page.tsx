import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import EventCard from "@/components/ui/EventCard";
import { TracksService } from "@/services/tracks.service";
import { SetsService } from "@/services/sets.service";
import { EventsService } from "@/services/events.service";
import {
  IconBrandInstagram,
  IconBrandSoundcloud,
  IconBrandYoutube,
} from "@tabler/icons-react";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Make It Funny | Links",
  description: "Accede a todas las redes sociales y contenido de Make It Funny",
};

export default async function LinksPage() {
  const tracks = await TracksService.getTracks();
  const sets = await SetsService.getSets();
  const events = await EventsService.getEvents();

  const latestTrack = tracks.length > 0 ? tracks[tracks.length - 1] : null;
  const latestSet = sets.length > 0 ? sets[sets.length - 1] : null;
  const nextEvent = events.length > 0 ? events[0] : null;

  return (
    <div className={styles.container}>
      <Section title="Make It Funny" className={styles.linksSection}>
        <div className={styles.profileImage}>
          <Image
            src="/images/icon.webp"
            alt="Make It Funny"
            width={150}
            height={150}
            className={styles.icon}
          />
        </div>
        <div className={styles.socialLinks}>
          <Link
            href="https://soundcloud.com/makeitfunny"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <IconBrandSoundcloud size={32} />
            <span>SoundCloud</span>
          </Link>
          <Link
            href="https://www.instagram.com/make.it.funny_"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <IconBrandInstagram size={32} />
            <span>Instagram</span>
          </Link>
          <Link
            href="https://www.youtube.com/@makeitfunnyy"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <IconBrandYoutube size={32} />
            <span>YouTube</span>
          </Link>
        </div>

        {nextEvent && (
          <div className={styles.sectionItem}>
            <h3 className={styles.sectionSubtitle}>Próximo Evento</h3>
            <EventCard event={nextEvent} showMoreLink={true} />
          </div>
        )}

        {latestTrack && (
          <div className={styles.sectionItem}>
            <h3 className={styles.sectionSubtitle}>Último Track</h3>
            <MusicPlayer
              track={{
                title: latestTrack.title,
                image: latestTrack.image,
                platforms: {
                  youtube: latestTrack.links.youtube,
                  spotify: latestTrack.links.spotify,
                  appleMusic: latestTrack.links.appleMusic,
                  soundcloud: latestTrack.links.soundcloud,
                },
              }}
              showMoreLink={true}
            />
          </div>
        )}

        {latestSet && (
          <div className={styles.sectionItem}>
            <h3 className={styles.sectionSubtitle}>Último Set</h3>
            <MusicPlayer
              track={{
                title: latestSet.title,
                platforms: {
                  youtube: latestSet.links.youtube,
                  soundcloud: latestSet.links.soundcloud,
                },
              }}
              showMoreLink={true}
            />
          </div>
        )}
      </Section>
    </div>
  );
}
