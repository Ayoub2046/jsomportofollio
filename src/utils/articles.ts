import type { ArticleItem } from "./data";
import { slugifyProductName } from "./product-tours";

export function escapeArticleHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getArticleSlug(article: Pick<ArticleItem, "slug" | "title">): string {
  const raw = (article.slug || "").trim();
  if (raw) return slugifyProductName(raw);
  return slugifyProductName(article.title || "article");
}

export function getArticleReadHref(article: Pick<ArticleItem, "slug" | "title">): string {
  return `/blog/read?slug=${encodeURIComponent(getArticleSlug(article))}`;
}

function formatInlineText(raw: string): string {
  const escaped = escapeArticleHtml(raw);
  // Support **bold** inline syntax
  return escaped.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-heading-1">$1</strong>');
}

/**
 * Formats plain or lightly structured article text from the Admin CMS into clean
 * editorial HTML with numbered section badges (1, 2, 3), subheadings, and bullet lists.
 */
export function renderArticleBodyHtml(content: string): string {
  const normalized = String(content || "")
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .trim();

  if (!normalized) {
    return `<p class="text-heading-3 leading-relaxed">Full article content coming soon.</p>`;
  }

  const lines = normalized.split("\n");
  const blocks: string[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push(
      `<ul class="my-5 space-y-2.5 pl-1">${listItems
        .map((item) => {
          // Bold text before ":" or " - " if present (editorial callout style)
          const colonMatch = item.match(/^([^:]{2,48}):\s+(.+)$/);
          const formatted = colonMatch
            ? `<strong class="font-semibold text-heading-1">${escapeArticleHtml(colonMatch[1])}:</strong> ${formatInlineText(colonMatch[2])}`
            : formatInlineText(item);
          return `<li class="flex items-start gap-3 text-heading-2/90 leading-relaxed"><span aria-hidden="true" class="mt-2.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0"></span><span>${formatted}</span></li>`;
        })
        .join("")}</ul>`
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    // Bullet item: "- ", "* ", "• "
    const bulletMatch = line.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1].trim());
      continue;
    }

    flushList();

    // Numbered section heading: "1. Mobile & Fintech Revolution" or "2) Startups"
    const numberedMatch = line.match(/^(\d{1,2})[.)]\s+(.+)$/);
    if (numberedMatch && numberedMatch[2].length <= 110) {
      blocks.push(
        `<h2 class="mt-9 mb-3 flex items-center gap-3 text-lg sm:text-xl font-bold text-heading-1">
          <span class="w-7 h-7 rounded-lg bg-primary/15 text-primary text-xs font-bold inline-flex items-center justify-center shrink-0">${escapeArticleHtml(numberedMatch[1])}</span>
          <span>${formatInlineText(numberedMatch[2])}</span>
        </h2>`
      );
      continue;
    }

    // Markdown heading: "## Heading" or "### Heading"
    const mdHeading = line.match(/^#{1,3}\s+(.+)$/);
    if (mdHeading) {
      blocks.push(
        `<h2 class="mt-9 mb-3 text-xl sm:text-2xl font-bold text-heading-1">${formatInlineText(mdHeading[1])}</h2>`
      );
      continue;
    }

    // Standalone short subheading line (ends with ":" and <= 80 chars)
    if (line.length <= 80 && line.endsWith(":")) {
      blocks.push(
        `<h3 class="mt-8 mb-3 text-base sm:text-lg font-bold text-heading-1">${escapeArticleHtml(line.slice(0, -1))}</h3>`
      );
      continue;
    }

    // Regular editorial paragraph
    blocks.push(
      `<p class="my-4 text-base sm:text-[1.0625rem] text-heading-2/90 leading-[1.8]">${formatInlineText(line)}</p>`
    );
  }

  flushList();
  return blocks.join("\n");
}
