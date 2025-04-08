import Section from "@/components/ui/Section";
import EventCard from "@/components/ui/EventCard";
import { events } from "@/data/events";

export const metadata = {
	title: "Eventos - Make It Funny",
	description: "Próximos eventos y fechas de Make It Funny",
};

export default function EventsPage() {
	return (
		<div className="container">
			<Section title="Próximos Eventos">
				{events.map((event) => (
					<EventCard key={event.title} event={event} showMoreLink={false} />
				))}
			</Section>
		</div>
	);
}
