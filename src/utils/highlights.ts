/** Resolve a highlight's View Details target, falling back to a Behance profile/portfolio. */
export function resolveHighlightLink(linkUrl: string | null | undefined, behanceUrl: string | null | undefined): string {
  const direct = (linkUrl || "").trim();
  if (direct && direct !== "#") return direct;
  const behance = (behanceUrl || "").trim();
  return behance || direct || "#";
}

