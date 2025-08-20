import { Track } from "@/interfaces/tracks";
import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";

type TrackApi = {
  id: number;
  title: string;
  image?: {
    formats: {
      medium: {
        url: string;
      };
    };
  };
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
    params.set("populate", "image");

    const response = await this.get<TrackApiResponse>(
      `tracks?${params.toString()}`
    );

    console.log(response.data[0].image);

    return response.data.map((track) => ({
      id: track.id,
      title: track.title,
      image: track.image
        ? `${process.env.NEXT_PUBLIC_CMS_API_URL}${track.image.formats.medium.url}`
        : undefined,
      links: {
        soundcloud: track.link_soundcloud,
        youtube: track.link_youtube,
        spotify: track.link_spotify,
        appleMusic: track.link_apple_music,
      },
    }));
  }
}
