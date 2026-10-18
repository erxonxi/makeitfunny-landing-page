/** Only lets through web and mail links typed in the CMS (no `javascript:` etc.). */
export function safeHref(value: string | null | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return;
  try {
    const url = new URL(raw);
    return ["http:", "https:", "mailto:"].includes(url.protocol)
      ? url.toString()
      : undefined;
  } catch {
    // "makeitfunny.es/algo" without protocol
    return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw)
      ? `https://${raw}`
      : undefined;
  }
}

/** "https://www.example.com/path/" → "example.com/path" */
export function prettyUrl(href: string): string {
  try {
    const u = new URL(href);
    if (u.protocol === "mailto:") return u.pathname;
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}${u.search}`;
  } catch {
    return href;
  }
}

export function mailto(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
