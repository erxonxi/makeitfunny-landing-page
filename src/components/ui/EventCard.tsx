import Link from "next/link";
import styles from "./EventCard.module.css";
import { Event } from "@/data/events";

interface EventCardProps {
  event: Event;
  showMoreLink?: boolean;
}

const EventCard = ({ event, showMoreLink = true }: EventCardProps) => {
  return (
    <div className={styles.eventCard}>
      <div className={styles.eventDetails}>
        <h3 className={styles.eventTitle}>{event.title}</h3>
        <p className={styles.eventLocation}>{event.location}</p>
        <p className={styles.eventDate}>{event.date.toLocaleDateString()}</p>
      </div>

      {event.link && (
        <Link href={event.link} className={styles.linkMore}>
          Más información &rarr;
        </Link>
      )}

      {showMoreLink && !event.link && (
        <Link href="/events" className={styles.linkMore}>
          Ver todas las fechas &rarr;
        </Link>
      )}
    </div>
  );
};

export default EventCard;
