import { Event } from "@/interfaces/events";
import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";

type EventApi = {
  id: number;
  title: string;
  date: string;
  location: string;
  link?: string;
};

type EventApiResponse = {
  data: EventApi[];
  meta: Meta;
};

export class EventsService extends HttpCmsService {
  static async getEvents(): Promise<Event[]> {
    const params = new URLSearchParams();
    params.set("pagination[limit]", "100");
    params.set("fields", "title,date,location,link");

    const response = await this.get<EventApiResponse>(
      `events?${params.toString()}`
    );

    return response.data
      .map((event) => ({
        id: event.id,
        title: event.title,
        date: new Date(event.date),
        location: event.location,
        link: event.link,
      }))
      .filter((event) => event.date > new Date());
  }
}
