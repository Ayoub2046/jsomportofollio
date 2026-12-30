import { fetchFullSiteDataRest } from "../lib/supabase-rest";
import { buildWhatsAppUrl, DEFAULT_CONTACT_EMAIL, type ArticleItem } from "../utils/data";
import {
  escapeArticleHtml as esc,
  getArticleReadHref,
  getArticleSlug,
  renderArticleBodyHtml,
} from "../utils/articles";

function bindShareActions(title: string) {
  const copyBtn = document.querySelector<HTMLButtonElement>("[data-copy-article-link]");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const tmp = document.createElement("input");
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      const label = copyBtn.querySelector<HTMLElement>("[data-copy-label]");
      if (label) {
        const prev = label.textContent;
        label.textContent = "Link copied!";
        copyBtn.classList.add("border-primary", "text-primary");
        setTimeout(() => {
          label.textContent = prev || "Copy link";
          copyBtn.classList.remove("border-primary", "text-primary");
        }, 2000);
      }
    });
  }

  const waShareBtn = document.querySelector<HTMLAnchorElement>("[data-share-article-wa]");
  if (waShareBtn) {
    const shareText = `${title}\n${window.location.href}`;
    waShareBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }
}

async function mountArticleReader() {
  const root = document.getElementById("article-reader-root");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const slugParam = (params.get("slug") || "").trim().toLowerCase();
  const idParam = (params.get("id") || "").trim();

  const siteData = await fetchFullSiteDataRest();
  const { settings, articles } = siteData;

  const activeArticle: ArticleItem | undefined =
    articles.find(
      (a) =>
        (idParam && a.id === idParam) ||
        (slugParam && getArticleSlug(a).toLowerCase() === slugParam)
    ) || articles[0];

  if (!activeArticle) return;

  document.title = `${activeArticle.title} — ${settings.brand_name}`;

  const contactEmail = settings.contact_email || DEFAULT_CONTACT_EMAIL;
  const waEnquireUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.brand_name}! I just read "${activeArticle.title}" and would like to talk it over with your team.`
  );

  const related = articles.filter((a) => a.id !== activeArticle.id);
  const keepFeatured = related[0];
  const keepSide = related.slice(1, 3);
  const bodyHtml = renderArticleBodyHtml(activeArticle.content || activeArticle.excerpt);
  const languageLabel =
    (activeArticle.language || "English").charAt(0).toUpperCase() +
    (activeArticle.language || "English").slice(1).toLowerCase();

  root.innerHTML = `
    <!-- Section 1: Editorial Split Header (Screenshot 1 top) -->
    <section class="pt-28 sm:pt-32 pb-10 md:pb-12 border-b border-box-border">
      <div class="mx-auto max-w-5xl w-full px-5 sm:px-8">
        <div class="grid md:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div class="md:col-span-7 space-y-5">
            <div class="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary">
              <span class="w-2 h-2 rounded-sm bg-primary"></span>
              <a href="/blog" class="hover:underline">Insights</a>
              <span class="text-heading-3">&middot;</span>
              <span class="text-heading-3">${esc(activeArticle.category)}</span>
            </div>

            <h1 class="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.12] tracking-tight text-heading-1">
              ${esc(activeArticle.title)}
            </h1>

            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-heading-3 font-medium pt-1">
              <span class="font-semibold text-heading-1">${esc(settings.brand_name)} team</span>
              <span aria-hidden="true">&middot;</span>
              <span>${esc(activeArticle.published_at)}</span>
              <span aria-hidden="true">&middot;</span>
              <span>${esc(activeArticle.read_time)}</span>
              <span aria-hidden="true">&middot;</span>
              <span>${esc(languageLabel)}</span>
            </div>
          </div>

          <div class="md:col-span-5">
            <div class="rounded-2xl overflow-hidden border border-box-border bg-[#130c2d] shadow-xl shadow-box-shadow aspect-[16/10]">
              <img
                src="${esc(activeArticle.cover_image_url || "/images/image1.webp")}"
                alt="${esc(activeArticle.title)}"
                width="640"
                height="400"
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Sticky Share Sidebar + Clean Editorial Article Body (Screenshot 1 bottom) -->
    <section class="py-12 md:py-16">
      <div class="mx-auto max-w-5xl w-full px-5 sm:px-8">
        <div class="grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
          <!-- Left Sticky Share Rail -->
          <aside class="md:col-span-3 md:sticky md:top-28 space-y-3">
            <p class="text-xs font-semibold text-heading-3">Share this article</p>
            <div class="flex md:flex-col gap-2.5">
              <button
                type="button"
                data-copy-article-link
                class="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-box-border bg-box-bg text-xs sm:text-sm font-semibold text-heading-1 hover:border-primary hover:text-primary transition cursor-pointer w-full md:max-w-[175px]"
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4 shrink-0">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
                <span data-copy-label>Copy link</span>
              </button>

              <a
                data-share-article-wa
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-box-border bg-box-bg text-xs sm:text-sm font-semibold text-heading-1 hover:border-primary hover:text-primary transition w-full md:max-w-[175px]"
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 text-primary shrink-0">
                  <path d="M12.031 2C6.508 2 2.023 6.485 2.023 12.007c0 1.766.461 3.49 1.337 5.012L2 22l5.125-1.344a9.97 9.97 0 004.906 1.292h.004c5.522 0 10.007-4.485 10.007-10.007 0-2.674-1.041-5.188-2.932-7.079A9.944 9.944 0 0012.031 2zm5.822 14.129c-.246.693-1.434 1.326-1.997 1.41-.51.076-1.155.108-1.864-.117-.43-.136-.982-.319-1.69-.624-2.976-1.284-4.918-4.279-5.067-4.478-.148-.199-1.21-1.61-1.21-3.071 0-1.461.765-2.18 1.037-2.478.272-.298.593-.373.791-.373.198 0 .395.002.568.01.182.009.426-.069.667.509.247.594.84 2.053.914 2.201.074.149.123.322.025.52-.099.198-.148.322-.296.495-.149.174-.313.388-.446.52-.148.148-.303.309-.13.606.173.297.768 1.267 1.649 2.052 1.133 1.01 2.088 1.323 2.385 1.472.297.148.47.123.643-.075.173-.198.742-.866.939-1.163.198-.297.396-.248.668-.149.272.099 1.73.816 2.027.965.297.148.494.222.569.346.074.124.074.718-.172 1.411z" />
                </svg>
                <span>WhatsApp</span>
              </a>
            </div>
          </aside>

          <!-- Main Prose Column -->
          <article class="md:col-span-9 max-w-2xl">
            ${bodyHtml}
          </article>
        </div>
      </div>
    </section>

    <!-- Section 3: Keep Reading Magazine Grid (Screenshot 2 top) -->
    ${
      keepFeatured
        ? `
      <section class="py-12 md:py-16 border-t border-box-border">
        <div class="mx-auto max-w-5xl w-full px-5 sm:px-8 space-y-6">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="space-y-1.5">
              <p class="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary">
                <span class="w-2 h-2 rounded-sm bg-primary"></span>
                <span>Read next</span>
              </p>
              <h2 class="text-2xl sm:text-3xl font-bold text-heading-1">Keep reading</h2>
            </div>
            <a href="/blog" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              <span>All articles</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div class="grid md:grid-cols-12 gap-5 items-stretch">
            <!-- Left Dark Midnight Featured Card -->
            <a href="${esc(getArticleReadHref(keepFeatured))}" class="md:col-span-6 group rounded-3xl overflow-hidden bg-[#130c2d] text-[#eef0f4] border border-white/10 shadow-xl flex flex-col hover:-translate-y-1 transition duration-300">
              <div class="aspect-[16/10] bg-black/40 overflow-hidden">
                <img src="${esc(keepFeatured.cover_image_url || "/images/image1.webp")}" alt="${esc(keepFeatured.title)}" width="600" height="375" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div class="p-6 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-2.5">
                  <p class="text-[11px] font-bold uppercase tracking-wider text-[#8f67ff]">${esc(keepFeatured.category)}</p>
                  <h3 class="text-xl sm:text-2xl font-bold text-white group-hover:text-[#8f67ff] transition leading-snug">${esc(keepFeatured.title)}</h3>
                  <p class="text-xs sm:text-sm text-[#eef0f4]/75 line-clamp-3 leading-relaxed">${esc(keepFeatured.excerpt)}</p>
                </div>
                <div class="text-xs text-[#eef0f4]/60 font-medium pt-2 border-t border-white/10">
                  ${esc(keepFeatured.published_at)} &middot; ${esc(keepFeatured.read_time)} &middot; ${esc(keepFeatured.language || "English")}
                </div>
              </div>
            </a>

            <!-- Right 2 Stacked Tonal Cards -->
            <div class="md:col-span-6 flex flex-col gap-5">
              ${keepSide
                .map(
                  (art) => `
                <a href="${esc(getArticleReadHref(art))}" class="flex-1 group rounded-3xl border border-primary/20 bg-primary/10 dark:bg-primary/15 p-4 sm:p-5 flex items-center gap-4 hover:-translate-y-0.5 hover:border-primary/45 transition duration-300 shadow-sm">
                  <img src="${esc(art.cover_image_url || "/images/image1.webp")}" alt="${esc(art.title)}" width="144" height="120" loading="lazy" decoding="async" class="w-24 sm:w-28 h-24 sm:h-28 rounded-2xl object-cover border border-box-border shrink-0 group-hover:scale-105 transition duration-300" />
                  <div class="min-w-0 flex-1 space-y-1.5">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-primary">${esc(art.category)}</p>
                    <h3 class="text-base sm:text-lg font-bold text-heading-1 group-hover:text-primary transition leading-snug line-clamp-3">${esc(art.title)}</h3>
                    <div class="text-xs text-heading-3 pt-1">
                      ${esc(art.published_at)} &middot; ${esc(art.read_time)} &middot; ${esc(art.language || "English")}
                    </div>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>`
        : ""
    }

    <!-- Section 4: Full-Width Brand-Colored Conversion Banner (Screenshot 2 bottom) -->
    <section class="bg-gradient-to-r from-[#6027ff] via-[#5220e0] to-[#3914a8] text-white py-16 md:py-20 relative overflow-hidden">
      <div aria-hidden="true" class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none"></div>
      <div aria-hidden="true" class="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#130c2d]/40 blur-3xl pointer-events-none"></div>
      <div class="mx-auto max-w-3xl w-full px-5 text-center space-y-5 relative z-10">
        <p class="inline-flex items-center gap-2 text-white/85 text-xs font-bold uppercase tracking-widest">
          <span class="w-2 h-2 rounded-sm bg-white"></span>
          <span>Talk to ${esc(settings.brand_name)}</span>
        </p>
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
          Would you like to talk it over?
        </h2>
        <p class="text-sm sm:text-base text-white/85 max-w-xl mx-auto leading-relaxed">
          Tell us about your situation. We'll answer with questions and ideas, and you decide what comes next.
        </p>
        <div class="pt-2 flex flex-wrap justify-center gap-3.5">
          ${
            waEnquireUrl
              ? `<a href="${esc(waEnquireUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary text-sm font-bold hover:bg-[#eef0f4] transition shadow-lg">Enquire on WhatsApp</a>`
              : `<button type="button" data-open-inquiry data-inquiry-topic="${esc(`Article Inquiry: ${activeArticle.title}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary text-sm font-bold hover:bg-[#eef0f4] transition shadow-lg cursor-pointer">Start a Conversation</button>`
          }
          <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Article Inquiry: ${activeArticle.title}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/35 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition cursor-pointer">
            Email us
          </button>
          <a href="mailto:${esc(contactEmail)}" class="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-white/80 hover:text-white transition">${esc(contactEmail)}</a>
        </div>
      </div>
    </section>
  `;

  bindShareActions(activeArticle.title);
}

mountArticleReader();
