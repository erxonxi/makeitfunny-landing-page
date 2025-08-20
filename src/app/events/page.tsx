import Section from "@/components/ui/Section";
import EventCard from "@/components/ui/EventCard";
import Divider from "@/components/layout/Divider";
import { EventsService } from "@/services/events.service";

export const metadata = {
  title: "Make It Funny | Eventos",
  description: "Próximos eventos y fechas de Make It Funny",
};

export default async function EventsPage() {
  const events = await EventsService.getEvents();

  return (
    <div className="container">
      <Section title="Próximos Eventos">
        {events.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              color: "var(--color-text)",
              opacity: 0.8,
            }}
          >
            <h3
              style={{
                fontSize: "1.5rem",
                marginBottom: "1rem",
                color: "var(--color-orange)",
              }}
            >
              ⚡ La maquinaria está en pausa, pero el beat nunca se detiene
            </h3>
            <p
              style={{
                fontSize: "1.1rem",
                marginBottom: "0.5rem",
              }}
            >
              El silencio es solo la calma antes de la tormenta sónica...
            </p>
            <p
              style={{
                fontSize: "1rem",
                fontStyle: "italic",
                opacity: 0.7,
              }}
            >
              Pronto volveremos con esa energía implacable que mueve cuerpo y
              mente 🔥
            </p>
          </div>
        ) : (
          events.map((event, index) => (
            <div key={`event-${index}`}>
              <EventCard event={event} showMoreLink={false} />
              {index < events.length - 1 && <Divider />}
            </div>
          ))
        )}
      </Section>
    </div>
  );
}
