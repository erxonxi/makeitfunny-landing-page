import Hero from "@/components/ui/Hero";
import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import EventCard from "@/components/ui/EventCard";
import BioCard from "@/components/ui/BioCard";
import { SetsService } from "@/services/sets.service";
import { EventsService } from "@/services/events.service";

export default async function Home() {
	const sets = await SetsService.getSets();
	const events = await EventsService.getEvents();

	const lastSet = sets[sets.length - 1];
	const nextEvent = events[events.length - 1];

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
				<EventCard event={nextEvent} />
			</Section>

			<Section id="bio" title="Make It Funny">
				<BioCard content="Explorando mis límites con una filosofía clara: hagas lo que hagas, hazlo divertido." />
			</Section>
		</>
	);
}
