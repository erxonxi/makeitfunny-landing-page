import { PreSaveTrack } from "@/interfaces/pre-save-tracks";
import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";

type PreSaveTrackApi = {
  id: number;
  title: string;
  url: string;
  image: {
    formats: {
      medium: {
        url: string;
      };
    };
  };
  release_date: string;
};

type PreSaveTrackApiResponse = {
  data: PreSaveTrackApi[];
  meta: Meta;
};

function mapPreSaveTrack(api: PreSaveTrackApi): PreSaveTrack {
  return {
    title: api.title,
    url: api.url,
    image: `${process.env.NEXT_PUBLIC_CMS_API_URL}${api.image.formats.medium.url}`,
    releaseDate: new Date(api.release_date),
  };
}

export class PreSaveTracksService extends HttpCmsService {
  static async getPreSaveTracks(): Promise<PreSaveTrack[]> {
    const params = new URLSearchParams();
    params.set("pagination[limit]", "100");
    params.set("fields", "title,url,release_date");
    params.set("populate", "image");

    const response = await this.get<PreSaveTrackApiResponse>(
      `pre-save-tracks?${params.toString()}`
    );

    return response.data
      .map(mapPreSaveTrack)
      .filter((track) => track.releaseDate > new Date());
  }
}
