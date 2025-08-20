import { Track } from "@/interfaces/tracks";
import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";

type TrackApi = {
  id: number;
  title: string;
  link_soundcloud: string;
  link_youtube?: string;
  link_spotify?: string;
  link_apple_music?: string;
};

type TrackApiResponse = {
  data: TrackApi[];
  meta: Meta;
};

export class TracksService extends HttpCmsService {
  static async getTracks(): Promise<Track[]> {
    const params = new URLSearchParams();
    params.set("pagination[limit]", "100");
    params.set(
      "fields",
      "title,link_soundcloud,link_youtube,link_spotify,link_apple_music"
    );

    const response = await this.get<TrackApiResponse>(
      `tracks?${params.toString()}`
    );

    return response.data.map((track) => ({
      id: track.id,
      title: track.title,
      links: {
        soundcloud: track.link_soundcloud,
        youtube: track.link_youtube,
        spotify: track.link_spotify,
        appleMusic: track.link_apple_music,
      },
    }));
  }
}
