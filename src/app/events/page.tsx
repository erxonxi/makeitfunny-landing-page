import Section from "@/components/ui/Section";
import EventCard from "@/components/ui/EventCard";
import Divider from "@/components/layout/Divider";
import { EventsService } from "@/services/events.service";

export const metadata = {
	title: "Eventos - Make It Funny",
	description: "Próximos eventos y fechas de Make It Funny",
};

export default async function EventsPage() {
	const events = await EventsService.getEvents();

	return (
		<div className="container">
			<Section title="Próximos Eventos">
				{events.map((event, index) => (
					<div key={`event-${index}`}>
						<EventCard event={event} showMoreLink={false} />
						{index < events.length - 1 && <Divider />}
					</div>
				))}
			</Section>
		</div>
	);
}
