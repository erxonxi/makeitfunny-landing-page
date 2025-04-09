import { HttpCmsService } from "./http-cms.service";
import { Meta } from "./metadata";

type ContactApi = {
  id: number;
  name: string;
  email: string;
  message: string;
};

type ContactApiResponse = {
  data: ContactApi[];
  meta: Meta;
};

export class ContactsService extends HttpCmsService {
  static async getContacts(): Promise<ContactApi[]> {
    const response = await this.get<ContactApiResponse>("contacts");
    
    return response.data;
  }

  static async createContact(contact: Omit<ContactApi, "id">): Promise<void> {
    await this.post("contacts", { data: contact });
  }
}
