import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";
import { Set } from "@/interfaces/sets";

type SetApi = {
  id: number;
  title: string;
  link_soundcloud: string;
  link_youtube: string;
};

type SetApiResponse = {
  data: SetApi[];
  meta: Meta;
};

export class SetsService extends HttpCmsService {
  static async getSets(): Promise<Set[]> {
    const params = new URLSearchParams();
    params.set("pagination[limit]", "100");
    params.set("fields", "title,link_soundcloud,link_youtube");

    const response = await this.get<SetApiResponse>(
      `sets?${params.toString()}`
    );


    return response.data.map((set) => ({
      id: set.id,
      title: set.title,
      links: {
        soundcloud: set.link_soundcloud,
        youtube: set.link_youtube,
      },
    }));
  }
}
