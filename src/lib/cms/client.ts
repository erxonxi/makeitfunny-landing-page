/**
 * Minimal Strapi REST client used by server components.
 *
 * Every request is tagged with CMS_TAG so the whole site can be refreshed
 * at once from the Strapi webhook (see app/api/revalidate/route.ts).
 * Pages are also regenerated every REVALIDATE_SECONDS as a safety net.
 */

const CMS_URL = process.env.NEXT_PUBLIC_CMS_API_URL?.replace(/\/+$/, "");
const CMS_TOKEN = process.env.CMS_API_TOKEN;

export const CMS_TAG = "cms";
export const REVALIDATE_SECONDS = 300;
/** A hung CMS must not keep visitors (or the build) waiting. */
const TIMEOUT_MS = 10_000;

export class CmsError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "CmsError";
  }
}

export function isCmsConfigured(): boolean {
  return Boolean(CMS_URL);
}

export async function cmsGet<T>(
  path: string,
  params: Record<string, string> = {},
  { fresh = false }: { fresh?: boolean } = {},
): Promise<T> {
  if (!CMS_URL)
    throw new CmsError("NEXT_PUBLIC_CMS_API_URL no está configurada");

  const query = new URLSearchParams(params).toString();
  const url = `${CMS_URL}/api/${path}${query ? `?${query}` : ""}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: CMS_TOKEN ? { Authorization: `Bearer ${CMS_TOKEN}` } : {},
      signal: AbortSignal.timeout(TIMEOUT_MS),
      // `fresh` skips Next's data cache, e.g. to check the CMS from the webhook.
      ...(fresh
        ? { cache: "no-store" as const }
        : { next: { revalidate: REVALIDATE_SECONDS, tags: [CMS_TAG] } }),
    });
  } catch (error) {
    throw new CmsError(
      `No se pudo conectar con el CMS (${path}): ${String(error)}`,
    );
  }

  if (!response.ok) {
    throw new CmsError(
      `El CMS respondió ${response.status} en /api/${path}`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

/** Uploads come back as "/uploads/x.jpg" with the local provider. */
export function cmsAssetUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `${CMS_URL}${url}`;
}
