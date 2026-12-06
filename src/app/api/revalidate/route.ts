import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms/client";
import { fetchSiteData, rememberSiteData } from "@/lib/content/load";

/**
 * Called by a Strapi webhook whenever content changes, so the site updates
 * at once instead of waiting for the 5 minute refresh.
 *
 * Strapi → Settings → Webhooks: POST https://makeitfunny.es/api/revalidate
 * with the header `Authorization: Bearer <REVALIDATE_SECRET>`.
 *
 * Expiring the cache makes the next visit wait for a fresh render, so the CMS
 * is read first: if it fails (down, wrong token…) the cache is left alone and
 * the site keeps showing the current version.
 */
function authorized(request: Request): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return false;
  const given = Buffer.from(match[1]);
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(request: Request) {
  if (!process.env.REVALIDATE_SECRET) {
    return Response.json(
      { revalidated: false, error: "REVALIDATE_SECRET no está configurado" },
      { status: 501 },
    );
  }
  if (!authorized(request)) {
    return Response.json(
      { revalidated: false, error: "No autorizado" },
      { status: 401 },
    );
  }
  try {
    rememberSiteData(await fetchSiteData({ fresh: true }));
  } catch (error) {
    console.error("[revalidate] El CMS no responde bien; no refresco.", error);
    return Response.json(
      { revalidated: false, error: "El CMS no responde" },
      { status: 503 },
    );
  }
  revalidateTag(CMS_TAG);
  return Response.json({ revalidated: true, now: Date.now() });
}
