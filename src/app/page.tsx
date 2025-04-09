import Hero from "@/components/ui/Hero";
import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import EventCard from "@/components/ui/EventCard";
import BioCard from "@/components/ui/BioCard";
import { SetsService } from "@/services/sets.service";
import { EventsService } from "@/services/events.service";
import { TracksService } from "@/services/tracks.service";

export default async function Home() {
	const sets = await SetsService.getSets();
	const events = await EventsService.getEvents();
	const tracks = await TracksService.getTracks();

	const lastTrack = tracks[tracks.length - 1];
	const lastSet = sets[sets.length - 1];
	const nextEvent = events[events.length - 1];

	const visibleSections = [
		lastTrack ? "track" : null,
		lastSet ? "set" : null,
		nextEvent ? "event" : null,
		"bio",
	].filter(Boolean);

	return (
		<>
			<Hero />

			{lastTrack && (
				<Section
					id="music"
					title="Última Canción"
					altBg={visibleSections.indexOf("track") % 2 === 0}
				>
					<MusicPlayer
						track={{
							title: lastTrack.title,
							link: lastTrack.links.soundcloud,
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
							link: lastSet.links.soundcloud,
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
