export class HttpCmsService {
  public static readonly API_URL = process.env.NEXT_PUBLIC_CMS_API_URL;
  public static readonly API_TOKEN = process.env.CMS_API_TOKEN;

  public static async get<T>(path: string): Promise<T> {
    const response = await fetch(`${this.API_URL}/api/${path}`, {
      headers: {
        Authorization: `Bearer ${this.API_TOKEN}`,
      },
    });

    return await response.json();
  }

  public static async post<T>(path: string, body: object): Promise<T> {
    const response = await fetch(`${this.API_URL}/api/${path}`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        Authorization: `Bearer ${this.API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    return await response.json();
  }

  public static async put<T>(path: string, body: object): Promise<T> {
    const response = await fetch(`${this.API_URL}/api/${path}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: {
        Authorization: `Bearer ${this.API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    return await response.json();
  }

  public static async delete<T>(path: string): Promise<T> {
    const response = await fetch(`${this.API_URL}/api/${path}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${this.API_TOKEN}`,
      },
    });

    return await response.json();
  }
}
